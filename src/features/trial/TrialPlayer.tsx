import { useState } from "react";
import { api } from "@/features/learning/api";
import { ExerciseStep } from "@/features/learning/ExerciseStep";
import type { AnswerFeedback } from "@/features/learning/types";
import type { TrialSnapshot } from "./types";

export function TrialPlayer({ attempt, onFinish }: { attempt: TrialSnapshot; onFinish: () => void }) {
  const [index, setIndex] = useState(0);
  const remaining = attempt.exercises.filter(({ answer }) => answer === null);
  const exercise = remaining[index];
  const answered = attempt.exercises.length - remaining.length + index;

  return (
    <section className="academy-player">
      <h1>Chào bạn!</h1>
      <p id="trial-progress">{answered}/{attempt.exercises.length} câu đã trả lời</p>
      <progress value={answered} max={attempt.exercises.length} aria-labelledby="trial-progress" />
      <ExerciseStep
        key={exercise.id}
        exercise={exercise}
        saveAnswer={(value) => api<AnswerFeedback>(`/trial/answers/${exercise.id}`, {
          method: "PUT",
          body: JSON.stringify({ value }),
        })}
        onNext={() => {
          if (index + 1 === remaining.length) onFinish();
          else setIndex(index + 1);
        }}
      />
    </section>
  );
}
