import { useState } from "react";
import { Link } from "react-router-dom";
import { Sticker } from "@/components/art/Sticker";
import { Spot } from "@/components/art/Spot";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { api, messageFor } from "@/features/learning/api";
import { useLearner } from "@/features/learning/learner-context";
import { ResourceNotice } from "@/features/learning/ResourceNotice";
import type { Exercise } from "@/features/learning/types";
import { useApiResource } from "@/features/learning/useApiResource";
import { PlacementQuestion } from "@/features/placement/PlacementQuestion";

interface Placement {
  id: string;
  answered: number;
  total: number;
  completed: boolean;
  question: Exercise | null;
  result: {
    correct: number;
    total: number;
    internalLevel: string;
    confidence: string;
    skills: Record<string, { correct: number; total: number }>;
    nextSteps: string[];
    note: string;
  } | null;
}
const skillLabels: Record<string, string> = {
  pinyin: "Pinyin",
  recognition: "Nhận diện chữ",
  meaning: "Nghĩa từ",
  grammar: "Cấu trúc câu",
};
export default function PlacementPage() {
  const { locale } = useLearner(),
    english = locale === "en-US";
  const resource = useApiResource<{ attempt: Placement | null }>("/placement");
  const [current, setCurrent] = useState<Placement>();
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const data = current ?? resource.data?.attempt;
  async function start() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      setCurrent(
        await api<Placement>("/placement/attempts", { method: "POST" }),
      );
    } catch (cause) {
      setError(messageFor(cause, locale));
    } finally {
      setBusy(false);
    }
  }
  async function answer(value: string) {
    if (!data?.question) return;
    setCurrent(
      await api<Placement>(`/placement/attempts/${data.id}/answer`, {
        method: "PUT",
        body: JSON.stringify({ questionId: data.question.id, value }),
      }),
    );
  }
  return (
    <section className="academy-settings placement-page">
      <header className="placement-intro">
        <Sticker pose={data?.result ? "cheer" : "think"} size="6rem" tint="sea" bob />
        <div>
          <h1>{english ? "Find a starting point" : "Tìm điểm bắt đầu"}</h1>
          <p>
            {english
              ? "12 short adaptive questions about Pinyin, recognition, meaning and grammar. Questions are currently in Vietnamese. Listening, speaking and independent writing are not assessed."
              : "12 câu ngắn điều chỉnh theo đáp án về Pinyin, nhận diện, nghĩa từ và cấu trúc câu. Bài này chưa đánh giá nghe, nói hoặc viết độc lập."}
          </p>
        </div>
      </header>
      {error && (
        <p role="alert" className="academy-error">
          {error}
        </p>
      )}
      {data === undefined ? (
        <ResourceNotice error={resource.error} retry={resource.reload} />
      ) : !data ? (
        <div className="academy-form placement-start raised">
          <Spot name="compass" size="5rem" />
          <p>
            {english
              ? "This is a learning suggestion, not an official HSK placement. You may always start from the beginning."
              : "Đây là gợi ý học nội bộ, không phải bài đánh giá cấp HSK. Bạn luôn có thể bắt đầu từ căn bản."}
          </p>
          <Button loading={busy} onClick={start}>
            {english ? "Start 12 questions" : "Bắt đầu 12 câu"}
          </Button>
          <Link to="/learn">
            {english ? "Start learning instead" : "Học từ đầu, không kiểm tra"}
          </Link>
        </div>
      ) : data.result ? (
        <section className="academy-form placement-result raised">
          <h2>{english ? "Suggested starting point" : "Gợi ý điểm bắt đầu"}</h2>
          <p>
            {data.result.correct}/{data.result.total}{" "}
            {english ? "correct" : "câu đúng"} ·{" "}
            {data.result.internalLevel === "foundation-plus"
              ? english
                ? "Foundation review"
                : "Ôn lại nền tảng"
              : english
                ? "Start with foundations"
                : "Bắt đầu từ nền tảng"}
          </p>
          <p>
            {english
              ? "Confidence is limited: each skill has only three questions. No lessons are unlocked automatically."
              : data.result.note}
          </p>
          <ul className="placement-results">
            {Object.entries(data.result.skills).map(([skill, result]) => (
              <li key={skill}>
                <span>{skillLabels[skill] ?? skill}</span>
                <strong>
                  {result.correct}/{result.total}
                </strong>
              </li>
            ))}
          </ul>
          <h3>{english ? "First three steps" : "Ba việc đầu tiên"}</h3>
          <ol className="placement-steps">
            {data.result.nextSteps.map((step, index) => (
              <li key={step} lang="vi" className="placement-step">
                <span className="placement-step__number" aria-hidden="true">{index + 1}</span>
                {step}
              </li>
            ))}
          </ol>
          <Link className="button button-primary" to="/learn">
            {english ? "Go to your journey" : "Về hành trình học"}
          </Link>
          <Button variant="secondary" loading={busy} onClick={start}>
            {english ? "Try a new check" : "Làm lại kiểm tra"}
          </Button>
        </section>
      ) : (
        <>
          <p aria-live="polite" className="placement-counter">
            {data.answered}/{data.total}{" "}
            {english
              ? "answered — saved automatically"
              : "câu đã trả lời — được lưu tự động"}
          </p>
          <ProgressBar
            value={data.answered}
            max={data.total}
            label={english ? "Placement progress" : "Tiến độ kiểm tra đầu vào"}
          />
          {data.question && (
            <PlacementQuestion
              key={`${data.id}:${data.question.id}`}
              question={data.question}
              save={answer}
              locale={locale}
            />
          )}
          <Link to="/learn">
            {english ? "Pause and return later" : "Tạm dừng và quay lại sau"}
          </Link>
        </>
      )}
    </section>
  );
}
