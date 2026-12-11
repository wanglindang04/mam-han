import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Sticker } from "@/components/art/Sticker";
import { Button } from "@/components/ui/Button";
import { api, messageFor } from "./api";
import { ExerciseStep } from "./ExerciseStep";
import { IntroDeck } from "./IntroDeck";
import { StageTrail } from "./StageTrail";
import { useLearner } from "./learner-context";
import { isJourneyAttempt } from "./learner-routes";
import type { AnswerFeedback, Attempt } from "./types";

export function LessonPlayer({ attempt }: { attempt: Attempt }) {
  const [index, setIndex] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { pathname, state } = useLocation();
  const { locale, copy, learner } = useLearner();
  const exercises = attempt.exercises.filter((exercise) => exercise.answer === null);
  const current = exercises[index];
  const answered = attempt.exercises.length - exercises.length + index;
  // Bài học từ mở bằng thẻ từ mới; đã trả lời câu nào rồi thì vào thẳng câu hỏi.
  const [showIntro, setShowIntro] = useState(() => (attempt.intro?.length ?? 0) > 0 && answered === 0);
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
      <header className="player-top">
        <h1 lang="vi">{attempt.title}</h1>
        <progress value={answered} max={attempt.exercises.length} aria-labelledby="lesson-progress" />
        <p id="lesson-progress">{copy.answered(answered, attempt.exercises.length)}</p>
        <StageTrail
          exercises={attempt.exercises}
          answered={answered}
          showingCards={showIntro}
          cardsLabel={attempt.intro?.length ? copy.wordCardsStage : undefined}
          label={copy.lessonStages}
        />
      </header>
      {showIntro && attempt.intro ? (
        <IntroDeck cards={attempt.intro} onDone={() => setShowIntro(false)} />
      ) : current ? (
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
        <div className="academy-panel academy-form player-finish">
          <Sticker pose="cheer" tint="sun" size="8rem" bob />
          <h2>{copy.allAnswered}</h2>
          <p>{copy.submitHelp}</p>
          {error && <p role="alert" className="academy-error">{error}</p>}
          <Button type="button" loading={busy} onClick={submit}>{copy.submit}</Button>
        </div>
      )}
    </section>
  );
}
