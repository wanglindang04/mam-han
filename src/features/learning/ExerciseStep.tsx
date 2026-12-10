import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { messageFor } from "./api";
import { ExerciseRenderer, supportsExercise } from "./ExerciseRenderer";
import { learnerCopy } from "./learner-copy";
import type { LearnerPreferences } from "./learner-settings";
import type { AnswerFeedback, Exercise } from "./types";

export function ExerciseStep({ exercise, saveAnswer, onNext, locale = "vi-VN" }: {
  exercise: Exercise;
  saveAnswer: (value: string) => Promise<AnswerFeedback>;
  onNext: () => void;
  locale?: LearnerPreferences["uiLocale"];
}) {
  const [value, setValue] = useState("");
  const [feedback, setFeedback] = useState<AnswerFeedback>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const copy = learnerCopy(locale);
  useEffect(() => heading.current?.focus(), []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!value.trim() || busy || feedback) return;
    setBusy(true);
    setError("");
    try {
      setFeedback(await saveAnswer(value));
    } catch (cause) {
      setError(messageFor(cause, locale));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="academy-panel academy-form academy-question" onSubmit={submit}>
      <h2 ref={heading} tabIndex={-1} lang="vi">{exercise.prompt}</h2>
      <p className="academy-cue" lang={/\p{Script=Han}/u.test(exercise.cue) ? "zh-CN" : "vi"}>{exercise.cue}</p>
      <ExerciseRenderer exercise={exercise} value={value} onChange={setValue} disabled={busy || !!feedback} locale={locale} />
      {error && <p className="academy-error" role="alert">{error}</p>}
      {feedback && (
        <p className="academy-feedback" role="status">
          <strong>{feedback.correct ? copy.correct : copy.incorrect}</strong> <span lang="vi">{feedback.feedback}</span>
        </p>
      )}
      {feedback ? (
        <Button key="next" type="button" onClick={onNext}>{copy.next}</Button>
      ) : (
        <Button key="check" type="submit" loading={busy} disabled={!value.trim() || !supportsExercise(exercise)}>{copy.check}</Button>
      )}
    </form>
  );
}
