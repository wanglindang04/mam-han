import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { api, messageFor } from "./api";
import { ExerciseStep } from "./ExerciseStep";
import { useLearner } from "./learner-context";
import { isJourneyAttempt } from "./learner-routes";
import type { AnswerFeedback, Attempt } from "./types";

export function LessonPlayer({ attempt }: { attempt: Attempt }) {
  const [index, setIndex] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { pathname, state } = useLocation();
  const { locale, copy } = useLearner();
  const exercises = attempt.exercises.filter((exercise) => exercise.answer === null);
  const current = exercises[index];
  const answered = attempt.exercises.length - exercises.length + index;
  const resultPath = `/lesson/attempt/${attempt.id}/result`;

  async function submit() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await api(`/attempts/${attempt.id}/submit`, { method: "POST" });
      navigate(resultPath, { replace: true, state });
    } catch (cause) {
      setError(messageFor(cause, locale));
      setBusy(false);
    }
  }

  return (
    <section className="academy-player">
      {!isJourneyAttempt(pathname, state) && <Link to="/learn">{copy.backToJourney}</Link>}
      <h1 lang="vi">{attempt.title}</h1>
      <p id="lesson-progress">{copy.answered(answered, attempt.exercises.length)}</p>
      <progress value={answered} max={attempt.exercises.length} aria-labelledby="lesson-progress" />
      {current ? (
        <ExerciseStep
          key={current.id}
          exercise={current}
          locale={locale}
          saveAnswer={(value) => api<AnswerFeedback>(`/attempts/${attempt.id}/answers/${current.id}`, {
            method: "PUT",
            body: JSON.stringify({ value }),
          })}
          onNext={() => setIndex(index + 1)}
        />
      ) : (
        <div className="academy-panel academy-form">
          <h2>{copy.allAnswered}</h2>
          <p>{copy.submitHelp}</p>
          {error && <p role="alert" className="academy-error">{error}</p>}
          <Button type="button" loading={busy} onClick={submit}>{copy.submit}</Button>
        </div>
      )}
    </section>
  );
}
