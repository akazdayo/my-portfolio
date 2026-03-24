import { useCallback, useEffect, useState } from "react";
import { startAuthentication } from "@simplewebauthn/browser";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ShieldCheck, UserPlus, Loader2 } from "lucide-react";

type KnownEntry = {
  name: string;
  addedAt: string;
};

export default function KnownSection() {
  const [names, setNames] = useState<KnownEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [inputName, setInputName] = useState("");
  const [adding, setAdding] = useState(false);
  const [addResult, setAddResult] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  const fetchNames = useCallback(async () => {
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

  const handleAdd = async () => {
    if (!inputName.trim()) return;

    setAdding(true);
    setAddResult(null);

    try {
      // 1. Get challenge from server
      const challengeRes = await fetch("/api/auth/challenge", {
        method: "POST",
      });
      if (!challengeRes.ok) {
        throw new Error("チャレンジの取得に失敗しました");
      }
      const options = await challengeRes.json();

      // 2. Authenticate with FIDO2 key
      const assertion = await startAuthentication({ optionsJSON: options });

      // 3. Send name + assertion to server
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
      fetchNames();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "エラーが発生しました";
      setAddResult({ ok: false, message });
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-16">
      <div className="mb-10 text-center">
        <h1 className="mb-2 text-3xl font-bold text-site-text">Known</h1>
        <p className="text-site-muted">リアルで会ったことがある人</p>
      </div>

      {/* Name list */}
      <div className="mb-12">
        {loading ? (
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div
                key={i}
                className="h-12 animate-pulse rounded-lg bg-site-border/50"
              />
            ))}
          </div>
        ) : error ? (
          <p className="text-center text-red-600">{error}</p>
        ) : names.length === 0 ? (
          <p className="text-center text-site-muted">まだ誰もいません</p>
        ) : (
          <ul className="space-y-2">
            {names.map((entry, i) => (
              <li key={i}>
                <Card className="border-site-border bg-white/60">
                  <CardContent className="flex items-center justify-between py-3">
                    <span className="font-medium text-site-text">
                      {entry.name}
                    </span>
                    <span className="text-sm text-site-muted">
                      {new Date(entry.addedAt).toLocaleDateString("ja-JP")}
                    </span>
                  </CardContent>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Add form */}
      <Card className="border-site-border bg-warm-50">
        <CardContent className="space-y-4 py-6">
          <div className="flex items-center gap-2 text-sm text-site-muted">
            <ShieldCheck className="h-4 w-4" />
            <span>FIDO2キーによる認証が必要です</span>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={inputName}
              onChange={(e) => setInputName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !adding) handleAdd();
              }}
              placeholder="名前を入力"
              className="flex-1 rounded-lg border border-site-border bg-white px-4 py-2 text-site-text placeholder:text-site-muted/60 focus:border-site-accent focus:outline-none focus:ring-1 focus:ring-site-accent"
              disabled={adding}
            />
            <Button
              onClick={handleAdd}
              disabled={adding || !inputName.trim()}
              className="bg-site-accent text-white hover:bg-site-accent-hover"
            >
              {adding ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <UserPlus className="h-4 w-4" />
              )}
              <span className="ml-1">追加</span>
            </Button>
          </div>

          {addResult && (
            <p
              className={`text-sm ${addResult.ok ? "text-green-600" : "text-red-600"}`}
            >
              {addResult.message}
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
