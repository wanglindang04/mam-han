import { Link, Navigate, useLocation, useParams } from "react-router-dom";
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
  const { copy } = useLearner();
  const { id } = useParams();
  const { pathname, state } = useLocation();
  const { data, error, reload } = useApiResource<LessonResult>(`/attempts/${encodeURIComponent(id ?? "")}/result`);
  if (!data) return <ResourceNotice error={error} retry={reload} />;
  return (
    <section className="academy-panel academy-result">
      <h1>{data.passed ? copy.passed : copy.failed}</h1>
      <p className="academy-score">{data.score}%</p>
      {data.xpAwarded > 0 && <p className="academy-xp">+{data.xpAwarded} XP</p>}
      <div className="academy-actions">
        <Link className="button button-primary button-md" to="/learn" replace={isJourneyAttempt(pathname, state)}>{copy.backToJourney}</Link>
        {data.passed && <Link className="button button-secondary button-md" to="/review">{copy.viewReview}</Link>}
      </div>
    </section>
  );
}
