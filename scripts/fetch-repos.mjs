import { mkdir, writeFile, readFile } from "node:fs/promises";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));

await loadDotEnv();

const GITHUB_USERNAME = process.env.PUBLIC_GITHUB_USERNAME;
if (!GITHUB_USERNAME) {
  throw new Error("[fetch-repos] Missing GITHUB_USERNAME in environment");
}
const PER_PAGE = Number(process.env.GITHUB_REPOS_PER_PAGE ?? "100");
const OUTPUT_FILE = process.env.GITHUB_REPOS_OUTPUT ?? "repos.json";
const EXTRA_REPOS = getExtraRepos();

const baseUrl = `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=${PER_PAGE}`;

const headers = {
  Accept: "application/vnd.github+json",
};

async function loadDotEnv() {
  const envPath = resolve(__dirname, "../.env");

  let raw = "";
  try {
    raw = await readFile(envPath, "utf8");
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "ENOENT"
    ) {
      return;
    }
    throw error;
  }

  raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#"))
    .forEach((line) => {
      const idx = line.indexOf("=");
      if (idx <= 0) return;
      const key = line.slice(0, idx).trim();
      if (!key || key in process.env) return;
      const value = line.slice(idx + 1).trim();
      process.env[key] = value;
    });
}

function getExtraRepos() {
  const staticDefs = [
    // 'owner/repo-name',
  ];
  const envDefs = process.env.GITHUB_EXTRA_REPOS;

  const parsedEnv = envDefs
    ? envDefs
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean)
    : [];

  const all = [...staticDefs, ...parsedEnv];

  return Array.from(new Set(all));
}

async function fetchPage(page) {
  const url = `${baseUrl}&page=${page}`;
  const res = await fetch(url, { headers });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(
      `GitHub API error ${res.status} for ${url}${detail ? `: ${detail}` : ""}`,
    );
  }

  const data = await res.json();
  const linkHeader = res.headers.get("Link") ?? "";
  const hasNext = /<([^>]+)>; rel="next"/i.test(linkHeader);

  return { data, hasNext };
}

async function fetchAllRepos() {
  let page = 1;
  let all = [];
  let hasNext = true;

  while (hasNext) {
    const { data, hasNext: more } = await fetchPage(page);
    all = all.concat(data);
    hasNext = more;
    page += 1;
    if (!Array.isArray(data) || data.length === 0) {
      break;
    }
  }

  return all;
}

function pickRepoFields(repo) {
  const selected = {
    id: repo.id,
    name: repo.name,
    full_name: repo.full_name,
    html_url: repo.html_url,
    description: repo.description,
    language: repo.language,
    stargazers_count: repo.stargazers_count,
    forks_count: repo.forks_count,
    updated_at: repo.updated_at,
  };

  if (repo?.owner?.login) {
    selected.owner = repo.owner.login;
  }

  if (Array.isArray(repo.topics) && repo.topics.length > 0) {
    selected.topics = repo.topics;
  }

  return selected;
}

async function fetchSingleRepo(fullName) {
  const url = `https://api.github.com/repos/${fullName}`;
  const res = await fetch(url, { headers });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(
      `GitHub API error ${res.status} for ${url}${detail ? `: ${detail}` : ""}`,
    );
  }

  return res.json();
}

async function fetchExtraRepos() {
  if (EXTRA_REPOS.length === 0) return [];

  console.log(`[fetch-repos] Fetching ${EXTRA_REPOS.length} extra repos…`);

  const results = await Promise.all(
    EXTRA_REPOS.map(async (fullName) => {
      try {
        return await fetchSingleRepo(fullName);
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : String(error ?? "unknown error");
        console.warn(`[fetch-repos] Skipping ${fullName}: ${message}`);
        return null;
      }
    }),
  );

  return results.filter(Boolean);
}

function mergeRepos(baseRepos, extraRepos) {
  const combined = [...baseRepos, ...extraRepos];
  const byId = new Map();

  for (const repo of combined) {
    if (!repo) continue;
    const key =
      repo.id != null
        ? String(repo.id)
        : (repo.full_name ?? repo.html_url ?? repo.name);
    if (!key) continue;
    if (!byId.has(key)) {
      byId.set(key, repo);
    }
  }

  return Array.from(byId.values()).sort((a, b) => {
    const left = a?.updated_at ? new Date(a.updated_at).getTime() : 0;
    const right = b?.updated_at ? new Date(b.updated_at).getTime() : 0;
    return right - left;
  });
}

async function main() {
  console.log(`[fetch-repos] Fetching repositories for ${GITHUB_USERNAME}…`);
  const [repos, extra] = await Promise.all([
    fetchAllRepos(),
    fetchExtraRepos(),
  ]);
  const merged = mergeRepos(repos, extra);
  const trimmed = merged.map(pickRepoFields);
  const outDir = resolve(__dirname, "../public");
  await mkdir(outDir, { recursive: true });
  const outPath = resolve(outDir, OUTPUT_FILE);
  await writeFile(outPath, JSON.stringify(trimmed), "utf8");
  console.log(
    `[fetch-repos] Saved ${trimmed.length} repositories to public/${OUTPUT_FILE}`,
  );
}

main().catch((err) => {
  console.error("[fetch-repos] Failed:", err);
  process.exitCode = 1;
});
