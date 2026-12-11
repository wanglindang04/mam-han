import { useEffect, useRef, useState, type FormEvent } from "react";
import { Sticker } from "@/components/art/Sticker";
import { Button } from "@/components/ui/Button";
import { messageFor } from "./api";
import { ExerciseRenderer, supportsExercise } from "./ExerciseRenderer";
import { learnerCopy } from "./learner-copy";
import type { LearnerPreferences } from "./learner-settings";
import type { AnswerFeedback, Exercise } from "./types";

export function ExerciseStep({ exercise, saveAnswer, onNext, locale = "vi-VN", script }: {
  exercise: Exercise;
  saveAnswer: (value: string) => Promise<AnswerFeedback>;
  onNext: () => void;
  locale?: LearnerPreferences["uiLocale"];
  script?: LearnerPreferences["scriptPreference"];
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

  const outcome = feedback ? (feedback.correct ? "correct" : "incorrect") : undefined;
  const cueIsHanzi = /\p{Script=Han}/u.test(exercise.cue);

  return (
    <form className="academy-panel academy-form academy-question" data-outcome={outcome} onSubmit={submit}>
      <h2 ref={heading} tabIndex={-1} lang="vi" className="question-prompt">{exercise.prompt}</h2>
      {exercise.type === "match" ? (
        <p className="question-hint" lang="vi">{exercise.cue}</p>
      ) : (
        <p className="academy-cue" data-hanzi={cueIsHanzi || undefined} lang={cueIsHanzi ? "zh-CN" : "vi"}>{exercise.cue}</p>
      )}
      <ExerciseRenderer exercise={exercise} value={value} onChange={setValue} disabled={busy || !!feedback} locale={locale} script={script} outcome={outcome} />
      {error && <p className="academy-error" role="alert">{error}</p>}
      {feedback ? (
        <div className="academy-feedback" data-outcome={outcome}>
          <Sticker pose={feedback.correct ? "cheer" : "think"} tint={feedback.correct ? "leaf" : "coral"} size="5.5rem" />
          <div role="status" className="academy-feedback__text">
            <strong>{feedback.correct ? copy.correct : copy.incorrect}</strong> <span lang="vi">{feedback.feedback}</span>
          </div>
          <Button key="next" type="button" onClick={onNext}>{copy.next}</Button>
        </div>
      ) : (
        <Button key="check" type="submit" loading={busy} disabled={!value.trim() || !supportsExercise(exercise)}>{copy.check}</Button>
      )}
    </form>
  );
}
