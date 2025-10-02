import { mkdir, writeFile } from "node:fs/promises";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import type { GitHubRepo, TrimmedRepo } from "./types.js";
import { GitHubClient } from "./github-client.js";
import {
  GITHUB_USERNAME,
  PER_PAGE,
  OUTPUT_FILE,
  EXTRA_REPOS,
} from "./config.js";

const __dirname = dirname(fileURLToPath(import.meta.url));

function pickRepoFields(repo: GitHubRepo): TrimmedRepo {
  const selected: TrimmedRepo = {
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


function mergeRepos(
  baseRepos: GitHubRepo[],
  extraRepos: GitHubRepo[],
): GitHubRepo[] {
  const combined = [...baseRepos, ...extraRepos];
  const byId = new Map<string, GitHubRepo>();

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

async function saveRepos(repos: TrimmedRepo[]): Promise<void> {
  const outDir = resolve(__dirname, "../public");
  await mkdir(outDir, { recursive: true });
  const outPath = resolve(outDir, OUTPUT_FILE);
  await writeFile(outPath, JSON.stringify(repos), "utf8");
  console.log(
    `[fetch-repos] Saved ${repos.length} repositories to public/${OUTPUT_FILE}`,
  );
}

async function main(): Promise<void> {
  console.log(`[fetch-repos] Fetching repositories for ${GITHUB_USERNAME}…`);

  const client = new GitHubClient(GITHUB_USERNAME, PER_PAGE);

  const [repos, extra] = await Promise.all([
    client.fetchAllUserRepos(),
    client.fetchMultipleRepos(EXTRA_REPOS),
  ]);

  const merged = mergeRepos(repos, extra);
  const trimmed = merged.map(pickRepoFields);

  await saveRepos(trimmed);
}

main().catch((err) => {
  console.error("[fetch-repos] Failed:", err);
  process.exitCode = 1;
});
