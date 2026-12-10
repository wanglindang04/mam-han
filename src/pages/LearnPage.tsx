import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { JourneyWorkspace } from "@/features/learning/JourneyWorkspace";
import { isJourneyAttempt } from "@/features/learning/learner-routes";
import { ResourceNotice } from "@/features/learning/ResourceNotice";
import type { LearningHome } from "@/features/learning/types";
import { useApiResource } from "@/features/learning/useApiResource";

export default function LearnPage() {
  const { pathname, state } = useLocation();
  const inLesson = isJourneyAttempt(pathname, state);
  const wasInLesson = useRef(inLesson);
  const { data, error, reload } = useApiResource<LearningHome>("/learning/home", { keepData: true });

  useEffect(() => {
    if (wasInLesson.current && !inLesson) reload();
    wasInLesson.current = inLesson;
  }, [inLesson, reload]);

  if (data) return <JourneyWorkspace home={data} />;
  return <div className="world-loading"><ResourceNotice error={error} retry={reload} /></div>;
}
