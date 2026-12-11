import { useState } from "react";
import { Sticker } from "@/components/art/Sticker";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { api } from "@/features/learning/api";
import { ExerciseStep } from "@/features/learning/ExerciseStep";
import type { AnswerFeedback } from "@/features/learning/types";
import type { TrialSnapshot } from "./types";

type Verdict = "correct" | "wrong" | "pending";

export function TrialPlayer({ attempt, onFinish }: { attempt: TrialSnapshot; onFinish: () => void }) {
  const [index, setIndex] = useState(0);
  // Kết quả câu hiện tại, dùng để đổi màu khung và sticker (leaf / coral).
  const [verdict, setVerdict] = useState<Verdict>("pending");
  const remaining = attempt.exercises.filter(({ answer }) => answer === null);
  const exercise = remaining[index];
  const answered = attempt.exercises.length - remaining.length + index;

  async function saveAnswer(value: string) {
    const feedback = await api<AnswerFeedback>(`/trial/answers/${exercise.id}`, {
      method: "PUT",
      body: JSON.stringify({ value }),
    });
    setVerdict(feedback.correct ? "correct" : "wrong");
    return feedback;
  }

  function next() {
    setVerdict("pending");
    if (index + 1 === remaining.length) onFinish();
    else setIndex(index + 1);
  }

  return (
    <section className={`academy-player trial-player trial-${verdict}`}>
      <header className="trial-head">
        <Sticker
          pose={verdict === "correct" ? "cheer" : verdict === "wrong" ? "think" : "read"}
          tint={verdict === "correct" ? "leaf" : verdict === "wrong" ? "coral" : "sun"}
          size="5.5rem"
          bob
        />
        <div className="trial-head-text">
          <h1>Chào bạn!</h1>
          <p id="trial-progress">{answered}/{attempt.exercises.length} câu đã trả lời</p>
        </div>
      </header>
      <ProgressBar value={answered} max={attempt.exercises.length} label="Tiến độ học thử" />
      <ExerciseStep key={exercise.id} exercise={exercise} saveAnswer={saveAnswer} onNext={next} />
    </section>
  );
}
