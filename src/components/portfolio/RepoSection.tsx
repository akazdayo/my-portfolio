import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Github, GitFork, History, Search, Star } from "lucide-react";

const env = import.meta.env as Record<string, string | undefined>;
const GITHUB_USERNAME = env.PUBLIC_GITHUB_USERNAME || env.GITHUB_USERNAME;
const PROFILE_URL = GITHUB_USERNAME
  ? `https://github.com/${GITHUB_USERNAME}`
  : undefined;

type Repo = {
  id: number;
  name: string;
  full_name?: string;
  html_url: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  updated_at: string;
  topics?: string[];
  owner?: string;
};

const getDisplayName = (repo: Repo) =>
  GITHUB_USERNAME && repo.owner && repo.owner !== GITHUB_USERNAME
    ? `${repo.owner}/${repo.name}`
    : repo.name;

export default function RepoSection() {
  const [repos, setRepos] = useState<Repo[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [q, setQ] = useState("");
  const [lang, setLang] = useState("All");
  const [sort, setSort] = useState<"updated" | "stars" | "name">("stars");

  useEffect(() => {
    const fetchRepos = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await fetch(`/repos.json`, {
          headers: { Accept: "application/json" },
        });
        if (!res.ok)
          throw new Error(`Failed to load repos.json: ${res.status}`);
        const data: Repo[] = await res.json();
        setRepos(data);
      } catch (e) {
        const err = e as { message?: string };
        setError(err.message || "Failed to fetch repositories");
      } finally {
        setLoading(false);
      }
    };

    fetchRepos();
  }, []);

  const languages = useMemo(() => {
    const s = new Set<string>();
    repos.forEach((r) => r.language && s.add(r.language));
    return ["All", ...Array.from(s).sort()];
  }, [repos]);

  const filteredSorted = useMemo(() => {
    return (repos || [])
      .filter((r) => (lang === "All" ? true : r.language === lang))
      .filter((r) => {
        if (!q) return true;
        const target =
          `${getDisplayName(r)} ${r.full_name || ""} ${r.description || ""} ${(r.topics || []).join(" ")}`.toLowerCase();
        return target.includes(q.toLowerCase());
      })
      .sort((a, b) => {
        if (sort === "updated")
          return +new Date(b.updated_at) - +new Date(a.updated_at);
        if (sort === "stars")
          return (b.stargazers_count || 0) - (a.stargazers_count || 0);
        return getDisplayName(a).localeCompare(getDisplayName(b));
      });
  }, [repos, lang, q, sort]);

  const [visible, setVisible] = useState(3);
  const showMore = () =>
    setVisible((v) => Math.min(v + 9, filteredSorted.length));

  return (
    <section className="px-4 sm:px-6 md:px-12 py-12 sm:py-16 bg-white/60 border-y border-site-border">
      <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-6">
        <h3 className="text-xl sm:text-2xl md:text-3xl font-semibold">All Repositories</h3>
        {PROFILE_URL && (
          <a
            href={PROFILE_URL}
            target="_blank"
            className="text-sm text-site-accent-hover inline-flex items-center gap-2"
            rel="noreferrer"
          >
            <Github className="h-4 w-4" /> View on GitHub
          </a>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <label className="sm:col-span-2 flex items-center gap-2 rounded-full border border-site-border bg-white px-4 py-2">
          <Search className="h-4 w-4 text-site-muted" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search name, desc, topics"
            className="w-full bg-transparent outline-none text-sm"
          />
        </label>

        <select
          value={lang}
          onChange={(e) => setLang(e.target.value)}
          className="rounded-full border border-site-border bg-white px-4 py-2 text-sm"
        >
          {languages.map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </select>

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as typeof sort)}
          className="rounded-full border border-site-border bg-white px-4 py-2 text-sm"
        >
          <option value="updated">Sort: Updated</option>
          <option value="stars">Sort: Stars</option>
          <option value="name">Sort: Name</option>
        </select>
      </div>

      <p className="text-sm text-site-muted mb-4">
        {filteredSorted.length} repositories • Build-time snapshot
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
        {filteredSorted.slice(0, visible).map((r) => {
          const displayName = getDisplayName(r);

          return (
            <a
              key={r.id}
              href={r.html_url}
              target="_blank"
              className="block"
              rel="noreferrer"
            >
              <Card className="bg-white/80 backdrop-blur border-site-border rounded-2xl shadow-sm hover:shadow transition-shadow">
                <CardContent className="p-6">
                  <div className="mb-3 flex items-center justify-between">
                    <h4 className="text-base md:text-lg font-semibold truncate mr-2">
                      {displayName}
                    </h4>
                    {r.language && (
                      <span className="text-xs rounded-full border border-tag-border bg-tag-bg px-2 py-1 text-tag-text">
                        {r.language}
                      </span>
                    )}
                  </div>
                  <p className="text-site-muted text-sm line-clamp-2 min-h-[2.5rem]">
                    {r.description || "No description"}
                  </p>

                  <div className="mt-4 flex items-center gap-4 text-sm text-site-muted">
                    <span className="inline-flex items-center gap-1">
                      <Star className="h-4 w-4" />
                      {r.stargazers_count}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <GitFork className="h-4 w-4" />
                      {r.forks_count}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <History className="h-4 w-4" />
                      {new Date(r.updated_at).toLocaleDateString()}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </a>
          );
        })}
      </div>

      {visible < filteredSorted.length && (
        <div className="mt-8 flex items-center justify-center">
          <Button
            onClick={showMore}
            className="rounded-full bg-site-accent hover:bg-site-accent-hover text-white px-6"
          >
            Show more
          </Button>
        </div>
      )}

      {loading && (
        <p className="mt-6 text-sm text-site-muted">Loading repositories…</p>
      )}
      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
    </section>
  );
}
