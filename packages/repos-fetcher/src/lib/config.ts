export const GITHUB_USERNAME: string =
  process.env.PUBLIC_GITHUB_USERNAME ??
  (() => {
    throw new Error("Missing GITHUB_USERNAME in environment");
  })();
export const PER_PAGE: number = Number(
  process.env.GITHUB_REPOS_PER_PAGE ?? "100",
);
export const OUTPUT_FILE: string =
  process.env.GITHUB_REPOS_OUTPUT ?? "public/repos.json";

export const EXTRA_REPOS: string[] = (() => {
  const extraDefs: string | undefined = process.env.GITHUB_EXTRA_REPOS;
  if (!extraDefs) return [];

  const parsedExtra = extraDefs
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  return Array.from(new Set(parsedExtra));
})();
