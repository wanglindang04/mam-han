import { useState, type CSSProperties } from "react";
import { Sticker } from "@/components/art/Sticker";
import { Button } from "@/components/ui/Button";
import { AcademyBrand } from "@/features/learning/AcademyBrand";
import { api, messageFor } from "@/features/learning/api";
import { ResourceNotice } from "@/features/learning/ResourceNotice";
import { useApiResource } from "@/features/learning/useApiResource";
import { TrialPlayer } from "@/features/trial/TrialPlayer";
import { TrialResult } from "@/features/trial/TrialResult";
import type { TrialSnapshot } from "@/features/trial/types";

type TrialResponse = { attempt: TrialSnapshot | null };

export default function TrialPage() {
  const source = useApiResource<TrialResponse>("/trial");
  const [started, setStarted] = useState<TrialSnapshot | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const attempt = started ?? source.data?.attempt;

  async function start() {
    setBusy(true);
    setError("");
    try {
      const response = await api<TrialResponse>("/trial", { method: "POST" });
      setStarted(response.attempt);
    } catch (cause) {
      setError(messageFor(cause));
    } finally {
      setBusy(false);
    }
  }

  function refresh() {
    setStarted(null);
    source.reload();
  }

  return (
    <div className="academy">
      <header className="academy-header"><AcademyBrand /></header>
      <main id="main" className="academy-main">
        {attempt?.result ? <TrialResult result={attempt.result} exercises={attempt.exercises} claimed={attempt.claimed} />
          : attempt ? <TrialPlayer key={attempt.id} attempt={attempt} onFinish={refresh} />
          : !source.data ? <ResourceNotice error={source.error} retry={refresh} />
          : (
            <section className="academy-result trial-intro raised">
              <div className="trial-intro-text">
                <span className="tag-solid" style={{ "--tag-color": "var(--color-sun)" } as CSSProperties}>HSK 1 · 3 câu</span>
                <h1>Học thử tiếng Trung</h1>
                <p>Thử ba câu về lời chào, chữ Hán và Pinyin.</p>
                {error && <p role="alert" className="academy-error">{error}</p>}
                <div className="academy-actions"><Button type="button" loading={busy} onClick={start}>Bắt đầu học thử</Button></div>
              </div>
              <div className="trial-intro-art">
                <p className="trial-cue" lang="zh-CN" aria-hidden="true">你好!</p>
                <Sticker pose="wave" tint="sun" size="9rem" bob />
              </div>
            </section>
          )}
      </main>
    </div>
  );
}
