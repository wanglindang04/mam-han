import { PaintedIcon } from "@/components/art/PaintedIcon";
import type { CSSProperties } from "react";
import { Link, Navigate, useLocation, useParams } from "react-router-dom";
import { Spot } from "@/components/art/Spot";
import { Sticker } from "@/components/art/Sticker";
import { journeyCopy } from "@/features/learning/journey-copy";
import { LessonPlayer } from "@/features/learning/LessonPlayer";
import { ResourceNotice } from "@/features/learning/ResourceNotice";
import { useLearner } from "@/features/learning/learner-context";
import type { Attempt, LessonResult } from "@/features/learning/types";
import { useApiResource } from "@/features/learning/useApiResource";
import { isJourneyAttempt } from "@/features/learning/learner-routes";

export function AttemptPage() {
  const { id } = useParams();
  const { state } = useLocation();
  const { data, error, reload } = useApiResource<Attempt>(`/attempts/${encodeURIComponent(id ?? "")}`);
  if (!data) return <ResourceNotice error={error} retry={reload} />;
  if (data.submitted) return <Navigate replace state={state} to={`/lesson/attempt/${data.id}/result`} />;
  return <LessonPlayer key={data.id} attempt={data} />;
}

export function ResultPage() {
  const { copy, locale } = useLearner();
  const { id } = useParams();
  const { pathname, state } = useLocation();
  const { data, error, reload } = useApiResource<LessonResult>(`/attempts/${encodeURIComponent(id ?? "")}/result`);
  if (!data) return <ResourceNotice error={error} retry={reload} />;
  const journey = journeyCopy(locale);
  return (
    <section className="academy-panel academy-result" data-passed={data.passed || undefined}>
      <span className="result-confetti" aria-hidden="true">
        {Array.from({ length: 14 }, (_, index) => <i key={index} style={{ "--i": index } as CSSProperties} />)}
      </span>
      <Sticker pose={data.passed ? "cheer" : "think"} tint={data.passed ? "sun" : "coral"} size="10rem" bob />
      <h1>{data.passed ? copy.passed : copy.failed}</h1>
      <p className="result-note">{data.passed ? journey.resultPassedNote : journey.resultFailedNote}</p>
      <div className="result-score" style={{ "--score": data.score } as CSSProperties}>
        {data.passed && <Spot name="medal" size="4.2rem" className="result-score__spot" />}
        <p className="academy-score">{data.score}%</p>
        <span>{journey.scoreLabel}</span>
      </div>
      {data.xpAwarded > 0 && <p className="academy-xp"><PaintedIcon name="xp" size={24} />+{data.xpAwarded} XP</p>}
      <div className="academy-actions">
        <Link className="button button-primary button-md" to="/learn" replace={isJourneyAttempt(pathname, state)}>{copy.backToJourney}</Link>
        {data.passed && <Link className="button button-secondary button-md" to="/review">{copy.viewReview}</Link>}
      </div>
    </section>
  );
}
