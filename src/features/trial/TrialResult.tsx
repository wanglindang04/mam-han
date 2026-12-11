import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Sticker } from "@/components/art/Sticker";
import { Button } from "@/components/ui/Button";
import { ApiError, api, messageFor } from "@/features/learning/api";
import type { Exercise } from "@/features/learning/types";
import type { TrialSnapshot } from "./types";

export function TrialResult({ result, exercises, claimed }: {
  result: NonNullable<TrialSnapshot["result"]>;
  exercises: Exercise[];
  claimed: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [needsAccount, setNeedsAccount] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  async function claim() {
    setBusy(true);
    setError("");
    try {
      const { attempt } = await api<{ attempt: { id: string } | null }>("/trial/claim", { method: "POST" });
      if (attempt) navigate(`/lesson/attempt/${attempt.id}/result`);
      else setError("Phiên học thử này không còn khả dụng để lưu.");
    } catch (cause) {
      if (cause instanceof ApiError && cause.status === 401) setNeedsAccount(true);
      else setError(messageFor(cause));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="academy-result trial-result raised">
      <Sticker
        pose={result.passed ? "cheer" : "think"}
        tint={result.passed ? "leaf" : "coral"}
        size="9rem"
        bob
      />
      <h1>Đã xong bài học thử</h1>
      <p className="academy-score">{result.correct}/{result.total}</p>
      {result.passed && !claimed && <p className="academy-xp">Lưu kết quả để nhận thưởng XP</p>}
      <p>{result.passed ? "Đạt yêu cầu bài học thử." : "Bạn có thể xem lại lời giải để ôn."}</p>
      <details className="academy-trial-feedback">
        <summary>Xem lại lời giải</summary>
        <ol className="academy-list">
          {exercises.map(({ id, prompt, answer }) => (
            <li key={id}>
              <strong>{prompt}</strong>
              <p>{answer?.correct ? "Chính xác." : "Chưa đúng."} {answer?.feedback}</p>
            </li>
          ))}
        </ol>
      </details>
      {error && <p role="alert" className="academy-error">{error}</p>}
      {claimed && <p role="status">Kết quả đã được lưu vào tài khoản.</p>}
      <div className="academy-actions">
        {claimed ? <Link className="button button-primary button-md" to="/learn">Vào lớp</Link> : needsAccount ? (
          <>
            <Link className="button button-primary button-md" to="/register">Tạo tài khoản để lưu</Link>
            <Link className="button button-secondary button-md" to="/login">Đăng nhập</Link>
          </>
        ) : <Button type="button" loading={busy} onClick={claim}>Lưu kết quả</Button>}
      </div>
    </section>
  );
}
