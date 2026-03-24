import { useCallback, useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { CalendarDays, Users } from "lucide-react";

type KnownEntry = {
  name: string;
  addedAt: string;
  signature: string;
};

export default function KnownSection() {
  const [names, setNames] = useState<KnownEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [openSignatureKey, setOpenSignatureKey] = useState<string | null>(null);

  const fetchNames = useCallback(async () => {
    setError(null);

    try {
      const res = await fetch("/api/known");
      if (!res.ok) throw new Error("Failed to fetch");
      const data = await res.json();
      setNames(data.names);
    } catch {
      setError("名前の取得に失敗しました");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNames();
  }, [fetchNames]);

  const formatDate = (value: string) =>
    new Date(value).toLocaleDateString("ja-JP", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });

  return (
    <section className="px-4 sm:px-6 md:px-12 pb-16 sm:pb-20 md:pb-24">
      <div className="mx-auto max-w-5xl">
        <Card className="border-site-border bg-white/70 shadow-none">
          <CardContent className="space-y-8 py-6 sm:py-8">
            <div className="space-y-5">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                <div>
                  <p className="mb-2 text-xs font-medium tracking-[0.18em] text-site-subtle uppercase">
                    Directory
                  </p>
                  <h2 className="text-2xl font-semibold text-site-text sm:text-3xl">
                    会ったことのある人たち
                  </h2>
                </div>
                <div className="inline-flex w-fit items-center gap-2 rounded-full border border-site-border bg-warm-50 px-4 py-2 text-sm text-site-body">
                  <Users className="h-4 w-4 text-site-accent" />
                  <span>{loading ? "読み込み中" : `${names.length} people`}</span>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              {loading ? (
                <div className="space-y-3">
                  {[...Array(4)].map((_, i) => (
                    <div
                      key={i}
                      className="h-18 animate-pulse rounded-2xl border border-site-border/80 bg-site-bg/70"
                    />
                  ))}
                </div>
              ) : error ? (
                <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
                  {error}
                </div>
              ) : names.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-site-border bg-site-bg/70 px-5 py-10 text-center text-site-muted">
                  まだ誰も登録されていません。
                </div>
              ) : (
                <ul className="space-y-3">
                  {names.map((entry, i) => {
                    const entryKey = `${entry.name}-${entry.addedAt}-${i}`;

                    return (
                      <li key={entryKey}>
                        <Card className="border-site-border bg-site-bg/70 shadow-none">
                          <CardContent className="flex flex-col gap-4 py-5">
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                              <span className="text-base font-medium text-site-text sm:text-lg">
                                {entry.name}
                              </span>
                              <div className="flex items-center gap-3 self-start sm:self-auto">
                                <span className="inline-flex items-center gap-2 text-sm text-site-muted">
                                  <CalendarDays className="h-4 w-4" />
                                  {formatDate(entry.addedAt)}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setOpenSignatureKey((current) =>
                                      current === entryKey ? null : entryKey,
                                    )}
                                  aria-expanded={openSignatureKey === entryKey}
                                  aria-label={`${entry.name} の署名を表示`}
                                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-site-border bg-white/80 text-lg transition hover:border-site-accent hover:bg-white"
                                >
                                  <span aria-hidden="true">🔐</span>
                                </button>
                              </div>
                            </div>

                            {openSignatureKey === entryKey && (
                              <div className="rounded-2xl border border-site-border bg-white/80 p-4">
                                <div className="mb-2 text-sm font-medium text-site-body">
                                  Signature
                                </div>
                                <code className="block break-all text-xs leading-6 text-site-muted sm:text-sm">
                                  {entry.signature}
                                </code>
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
