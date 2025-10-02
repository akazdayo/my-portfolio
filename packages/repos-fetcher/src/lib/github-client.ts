import type { GitHubRepo, FetchPageResult } from "./types.js";

const API_BASE_URL = "https://api.github.com";
const HEADERS = {
  Accept: "application/vnd.github+json",
};

export class GitHubClient {
  constructor(
    private readonly username: string,
    private readonly perPage: number,
  ) {}

  async fetchAllUserRepos(): Promise<GitHubRepo[]> {
    const baseUrl = `${API_BASE_URL}/users/${this.username}/repos?sort=updated&per_page=${this.perPage}`;
    let page = 1;
    let all: GitHubRepo[] = [];
    let hasNext = true;

    while (hasNext) {
      const { data, hasNext: more } = await this.fetchPage(baseUrl, page);
      all = all.concat(data);
      hasNext = more;
      page += 1;
      if (!Array.isArray(data) || data.length === 0) {
        break;
      }
    }

    return all;
  }

  async fetchSingleRepo(fullName: string): Promise<GitHubRepo> {
    const url = `${API_BASE_URL}/repos/${fullName}`;
    const res = await fetch(url, { headers: HEADERS });

    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      throw new Error(
        `GitHub API error ${res.status} for ${url}${detail ? `: ${detail}` : ""}`,
      );
    }

    return res.json() as Promise<GitHubRepo>;
  }

  async fetchMultipleRepos(fullNames: string[]): Promise<GitHubRepo[]> {
    if (fullNames.length === 0) return [];

    console.log(`[fetch-repos] Fetching ${fullNames.length} extra repos…`);

    const results = await Promise.all(
      fullNames.map(async (fullName) => {
        try {
          return await this.fetchSingleRepo(fullName);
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

    return results.filter((repo): repo is GitHubRepo => repo !== null);
  }

  private async fetchPage(
    baseUrl: string,
    page: number,
  ): Promise<FetchPageResult> {
    const url = `${baseUrl}&page=${page}`;
    const res = await fetch(url, { headers: HEADERS });

    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      throw new Error(
        `GitHub API error ${res.status} for ${url}${detail ? `: ${detail}` : ""}`,
      );
    }

    const data = (await res.json()) as GitHubRepo[];
    const linkHeader = res.headers.get("Link") ?? "";
    const hasNext = /<([^>]+)>; rel="next"/i.test(linkHeader);

    return { data, hasNext };
  }
}
