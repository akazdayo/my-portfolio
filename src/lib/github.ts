import type { GithubRepo } from "./github-types";

const GITHUB_USERNAME = "akazdayo"; // TODO: move to env if needed
const PER_PAGE = 100;
const CACHE_TTL_MS = 1000 * 60 * 30; // 30 minutes

let cachedRepos: GithubRepo[] | null = null;
let cacheTimestamp = 0;

async function fetchReposPage(page: number, signal?: AbortSignal): Promise<Response> {
  const headers: RequestInit["headers"] = {
    Accept: "application/vnd.github+json",
  };

  return fetch(`https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=${PER_PAGE}&page=${page}`,
    {
      headers,
      signal,
    }
  );
}

export async function fetchGithubRepos(signal?: AbortSignal): Promise<{
  repos: GithubRepo[];
  fetchedAt: string;
  fromCache: boolean;
}> {
  const now = Date.now();

  if (cachedRepos && now - cacheTimestamp < CACHE_TTL_MS) {
    return {
      repos: cachedRepos,
      fetchedAt: new Date(cacheTimestamp).toISOString(),
      fromCache: true,
    };
  }

  const controller = signal ? undefined : new AbortController();
  const fetchSignal = signal ?? controller?.signal;

  const res1 = await fetchReposPage(1, fetchSignal);
  if (!res1.ok) {
    throw new Error(`GitHub API error: ${res1.status}`);
  }
  const data1: GithubRepo[] = await res1.json();

  let combined = data1;

  const link = res1.headers.get("Link") || "";
  const hasNext = /<([^>]+)>; rel="next"/i.test(link);

  if (hasNext) {
    const res2 = await fetchReposPage(2, fetchSignal);
    if (!res2.ok) {
      throw new Error(`GitHub API error: ${res2.status}`);
    }
    const data2: GithubRepo[] = await res2.json();
    combined = [...data1, ...data2];
  }

  cachedRepos = combined;
  cacheTimestamp = now;

  return {
    repos: combined,
    fetchedAt: new Date(cacheTimestamp).toISOString(),
    fromCache: false,
  };
}

export { GITHUB_USERNAME };
