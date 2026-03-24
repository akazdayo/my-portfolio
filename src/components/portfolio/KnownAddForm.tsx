import { useState } from "react";
import { startAuthentication } from "@simplewebauthn/browser";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2, ShieldCheck, UserPlus } from "lucide-react";

export default function KnownAddForm() {
  const [inputName, setInputName] = useState("");
  const [adding, setAdding] = useState(false);
  const [addResult, setAddResult] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  const handleAdd = async () => {
    if (!inputName.trim()) return;

    setAdding(true);
    setAddResult(null);

    try {
      const challengeRes = await fetch("/api/auth/challenge", {
        method: "POST",
      });
      if (!challengeRes.ok) {
        throw new Error("チャレンジの取得に失敗しました");
      }
      const options = await challengeRes.json();

      const assertion = await startAuthentication({ optionsJSON: options });

      const addRes = await fetch("/api/known", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: inputName.trim(), assertion }),
      });

      const result = await addRes.json();

      if (!addRes.ok) {
        throw new Error(result.error || "追加に失敗しました");
      }

      setAddResult({ ok: true, message: "追加しました！" });
      setInputName("");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "エラーが発生しました";
      setAddResult({ ok: false, message });
    } finally {
      setAdding(false);
    }
  };

  return (
    <section className="px-4 sm:px-6 md:px-12 pb-16 sm:pb-20 md:pb-24">
      <div className="mx-auto max-w-3xl">
        <Card className="border-site-border bg-white/70 shadow-none">
          <CardContent className="space-y-6 py-6 sm:py-8">
            <div className="rounded-[1.75rem] border border-site-border bg-warm-50 p-5 sm:p-6">
              <h2 className="text-2xl font-semibold text-site-text sm:text-3xl">
                Known に追加する
              </h2>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <input
                  type="text"
                  value={inputName}
                  onChange={(e) => setInputName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !adding) handleAdd();
                  }}
                  placeholder="名前を入力"
                  className="min-w-0 flex-1 rounded-full border border-site-border bg-white px-4 py-3 text-site-text placeholder:text-site-muted/60 focus:border-site-accent focus:outline-none focus:ring-1 focus:ring-site-accent"
                  disabled={adding}
                />
                <Button
                  onClick={handleAdd}
                  disabled={adding || !inputName.trim()}
                  className="h-11 rounded-full bg-site-accent px-5 text-white hover:bg-site-accent-hover sm:px-6"
                >
                  {adding ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <UserPlus className="h-4 w-4" />
                  )}
                  <span>{adding ? "認証中..." : "追加する"}</span>
                </Button>
              </div>

              {addResult && (
                <p
                  className={`mt-4 rounded-2xl px-4 py-3 text-sm ${
                    addResult.ok
                      ? "bg-green-50 text-green-700"
                      : "bg-red-50 text-red-700"
                  }`}
                >
                  {addResult.message}
                </p>
              )}
            </div>

            <a
              href="/known"
              className="inline-flex text-sm text-site-muted transition hover:text-site-text"
            >
              ← Known 一覧に戻る
            </a>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
