import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Github, GitFork, History, Search, Star } from "lucide-react";

const GITHUB_USERNAME = "akazdayo"; // ← あなたのユーザー名に変更
const PER_PAGE = 100; // GitHub API の最大値

type Repo = {
  id: number;
  name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  updated_at: string;
  topics?: string[];
};

export default function RepoSection() {
  const [repos, setRepos] = useState<Repo[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [q, setQ] = useState("");
  const [lang, setLang] = useState("All");
  const [sort, setSort] = useState<"updated" | "stars" | "name">("stars");

  useEffect(() => {
    const fetchOnceOrTwice = async () => {
      try {
        setLoading(true);
        setError(null);
        const headers = { Accept: "application/vnd.github+json" } as RequestInit["headers"];

        const res1 = await fetch(`https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=${PER_PAGE}&page=1`, { headers });
        if (!res1.ok) throw new Error(`GitHub API error: ${res1.status}`);
        const data1: Repo[] = await res1.json();

        let combined = data1;

        const link = res1.headers.get("Link") || "";
        const hasNext = /<([^>]+)>; rel="next"/i.test(link);
        if (hasNext) {
          const res2 = await fetch(`https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=${PER_PAGE}&page=2`, { headers });
          if (!res2.ok) throw new Error(`GitHub API error: ${res2.status}`);
          const data2: Repo[] = await res2.json();
          combined = [...data1, ...data2];
        }

        setRepos(combined);
      } catch (e) {
        const err = e as { message?: string };
        setError(err.message || "Failed to fetch repositories");
      } finally {
        setLoading(false);
      }
    };

    fetchOnceOrTwice();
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
        const target = `${r.name} ${r.description || ""} ${(r.topics || []).join(" ")}`.toLowerCase();
        return target.includes(q.toLowerCase());
      })
      .sort((a, b) => {
        if (sort === "updated") return +new Date(b.updated_at) - +new Date(a.updated_at);
        if (sort === "stars") return (b.stargazers_count || 0) - (a.stargazers_count || 0);
        return a.name.localeCompare(b.name);
      });
  }, [repos, lang, q, sort]);

  const [visible, setVisible] = useState(3);
  const showMore = () => setVisible((v) => Math.min(v + 9, filteredSorted.length));

  return (
    <section className="px-6 md:px-12 py-16 bg-white/60 border-y border-[#e7e1d7]">
      <div className="flex items-end justify-between gap-4 flex-wrap mb-6">
        <h3 className="text-2xl md:text-3xl font-semibold">All Repositories</h3>
        <a href={`https://github.com/${GITHUB_USERNAME}`} target="_blank" className="text-sm text-[#b45309] inline-flex items-center gap-2" rel="noreferrer">
          <Github className="h-4 w-4" /> View on GitHub
        </a>
      </div>

      <div className="grid md:grid-cols-4 gap-3 mb-6">
        <label className="col-span-2 flex items-center gap-2 rounded-full border border-[#e7e1d7] bg-white px-4 py-2">
          <Search className="h-4 w-4 text-[#6b7280]" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search name, desc, topics"
            className="w-full bg-transparent outline-none text-sm"
          />
        </label>

        <select value={lang} onChange={(e) => setLang(e.target.value)} className="rounded-full border border-[#e7e1d7] bg-white px-4 py-2 text-sm">
          {languages.map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </select>

        <select value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} className="rounded-full border border-[#e7e1d7] bg-white px-4 py-2 text-sm">
          <option value="updated">Sort: Updated</option>
          <option value="stars">Sort: Stars</option>
          <option value="name">Sort: Name</option>
        </select>
      </div>

      <p className="text-sm text-[#6b7280] mb-4">{filteredSorted.length} repositories • API fetch ≤ 2</p>

      <div className="grid md:grid-cols-3 gap-6 md:gap-8">
        {filteredSorted.slice(0, visible).map((r) => (
          <a key={r.id} href={r.html_url} target="_blank" className="block" rel="noreferrer">
            <Card className="bg-white/80 backdrop-blur border-[#e7e1d7] rounded-2xl shadow-sm hover:shadow transition-shadow">
              <CardContent className="p-6">
                <div className="mb-3 flex items-center justify-between">
                  <h4 className="text-base md:text-lg font-semibold truncate mr-2">{r.name}</h4>
                  {r.language && (
                    <span className="text-xs rounded-full border border-[#fae8c8] bg-[#fffbeb] px-2 py-1 text-[#a16207]">{r.language}</span>
                  )}
                </div>
                <p className="text-[#6b7280] text-sm line-clamp-2 min-h-[2.5rem]">{r.description || "No description"}</p>

                <div className="mt-4 flex items-center gap-4 text-sm text-[#6b7280]">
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
        ))}
      </div>

      {visible < filteredSorted.length && (
        <div className="mt-8 flex items-center justify-center">
          <Button onClick={showMore} className="rounded-full bg-[#d97706] hover:bg-[#b45309] text-white px-6">
            Show more
          </Button>
        </div>
      )}

      {loading && <p className="mt-6 text-sm text-[#6b7280]">Loading repositories…</p>}
      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
    </section>
  );
}
