import type { JourneySummary, LessonKind, LessonSummary } from "./types";
import type { SpotName } from "@/components/art/Spot";

export interface JourneyGroup {
  /** null: các bài lẻ không thuộc hành trình nào. */
  journey: JourneySummary | null;
  lessons: LessonSummary[];
}

/** Nhóm các bài liên tiếp theo hành trình, giữ nguyên thứ tự trên bản đồ. */
export function groupByJourney(lessons: LessonSummary[], journeys: JourneySummary[] = []): JourneyGroup[] {
  const byId = new Map(journeys.map((journey) => [journey.id, journey]));
  const groups: JourneyGroup[] = [];
  for (const lesson of lessons) {
    const journey = (lesson.journeyId && byId.get(lesson.journeyId)) || null;
    const last = groups.at(-1);
    if (last && last.journey?.id === journey?.id) last.lessons.push(lesson);
    else groups.push({ journey, lessons: [lesson] });
  }
  return groups;
}

export function journeyOf(lesson: LessonSummary | undefined, journeys: JourneySummary[] = []) {
  return lesson?.journeyId ? journeys.find((journey) => journey.id === lesson.journeyId) : undefined;
}

/** Đồ vật minh họa cho từng loại bài: sách = học từ, thẻ = luyện tập, con dấu = kiểm tra. */
export const kindSpot: Record<LessonKind, SpotName> = { vocab: "book", quiz: "cards", test: "seal" };
