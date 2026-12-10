import { JourneyWorkspace } from "@/features/learning/JourneyWorkspace";
import { ResourceNotice } from "@/features/learning/ResourceNotice";
import type { LearningHome } from "@/features/learning/types";
import { useApiResource } from "@/features/learning/useApiResource";

export default function LearnPage() {
  const { data, error, reload } = useApiResource<LearningHome>("/learning/home");

  if (data) return <JourneyWorkspace home={data} />;
  return <div className="world-loading"><ResourceNotice error={error} retry={reload} /></div>;
}
