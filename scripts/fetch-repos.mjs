import { mkdir, writeFile } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));

const GITHUB_USERNAME = process.env.GITHUB_USERNAME ?? 'akazdayo';
const PER_PAGE = Number(process.env.GITHUB_REPOS_PER_PAGE ?? '100');
const OUTPUT_FILE = process.env.GITHUB_REPOS_OUTPUT ?? 'repos.json';

const baseUrl = `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=${PER_PAGE}`;

const headers = {
  Accept: 'application/vnd.github+json',
};

async function fetchPage(page) {
  const url = `${baseUrl}&page=${page}`;
  const res = await fetch(url, { headers });

  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    throw new Error(`GitHub API error ${res.status} for ${url}${detail ? `: ${detail}` : ''}`);
  }

  const data = await res.json();
  const linkHeader = res.headers.get('Link') ?? '';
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
    html_url: repo.html_url,
    description: repo.description,
    language: repo.language,
    stargazers_count: repo.stargazers_count,
    forks_count: repo.forks_count,
    updated_at: repo.updated_at,
  };

  if (Array.isArray(repo.topics) && repo.topics.length > 0) {
    selected.topics = repo.topics;
  }

  return selected;
}

async function main() {
  console.log(`[fetch-repos] Fetching repositories for ${GITHUB_USERNAME}…`);
  const repos = await fetchAllRepos();
  const trimmed = repos.map(pickRepoFields);
  const outDir = resolve(__dirname, '../public');
  await mkdir(outDir, { recursive: true });
  const outPath = resolve(outDir, OUTPUT_FILE);
  await writeFile(outPath, JSON.stringify(trimmed, null, 2), 'utf8');
  console.log(`[fetch-repos] Saved ${trimmed.length} repositories to public/${OUTPUT_FILE}`);
}

main().catch((err) => {
  console.error('[fetch-repos] Failed:', err);
  process.exitCode = 1;
});
