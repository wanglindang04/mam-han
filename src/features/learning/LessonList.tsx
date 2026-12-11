import { Button } from "@/components/ui/Button";
import { Spot, type SpotName } from "@/components/art/Spot";
import { journeyCopy } from "./journey-copy";
import { groupByJourney, kindSpot } from "./journey-groups";
import { useLearner } from "./learner-context";
import type { JourneySummary, LessonSummary } from "./types";

type LessonControls = { pending?: string; onStart: (lessonId: string) => void };

// Màu vùng đất cho từng trạm (Làng Khởi Nguyên = vàng nắng, các vùng sau lần lượt đổi màu).
const regionColors = ["sun", "leaf", "sea", "plum", "coral", "rose"] as const;
export function regionColorOf(index: number) {
  return `var(--color-${regionColors[index % regionColors.length]})`;
}

export function LessonAction({ lesson, pending, onStart }: LessonControls & { lesson: LessonSummary }) {
  const { copy } = useLearner();
  return (
    <Button
      type="button"
      variant={lesson.state === "completed" ? "secondary" : "primary"}
      size="sm"
      loading={pending === lesson.id}
      disabled={lesson.state === "locked" || !!pending}
      aria-label={`${copy[lesson.state]} · ${lesson.title}`}
      onClick={() => onStart(lesson.id)}
    >
      {copy[lesson.state]}
    </Button>
  );
}

function stateSpot(lesson: LessonSummary): SpotName {
  if (lesson.state === "completed") return "medal";
  if (lesson.state === "locked") return "gate";
  return kindSpot[lesson.kind ?? "vocab"];
}

const isCurrent = (lesson: LessonSummary) => lesson.state === "inProgress" || lesson.state === "available";

// #region Một dòng trạm
function LessonRow({ lesson, number, pending, onStart }: LessonControls & { lesson: LessonSummary; number: number }) {
  const { copy, locale } = useLearner();
  const journey = journeyCopy(locale);
  return (
    <li className="world-lesson" data-state={lesson.state} data-kind={lesson.kind}>
      <Spot name={stateSpot(lesson)} size="3.2rem" className="world-lesson__spot" />
      <div className="world-lesson__text">
        <span className="world-lesson__eyebrow">
          {journey.stopNumber(number)} · {lesson.kind ? `${journey.lessonKind[lesson.kind]} · ` : ""}{copy.lessonState[lesson.state]}
        </span>
        <h3 lang="vi">{lesson.title}</h3>
        <p lang="vi">{lesson.summary}</p>
        {lesson.bestScore !== null && <p className="world-lesson__score">{copy.bestScore(lesson.bestScore)}</p>}
      </div>
      <LessonAction lesson={lesson} pending={pending} onStart={onStart} />
    </li>
  );
}
// #endregion

// #region Danh sách: nhóm theo hành trình, hành trình đang học mở sẵn
export function LessonList({ lessons, journeys, pending, onStart }: LessonControls & {
  lessons: LessonSummary[];
  journeys?: JourneySummary[];
}) {
  const { copy, locale } = useLearner();
  const journey = journeyCopy(locale);
  const groups = groupByJourney(lessons, journeys);
  const numberOf = new Map(lessons.map((lesson, index) => [lesson.id, index + 1]));
  const currentGroup = groups.find((group) => group.lessons.some(isCurrent)) ?? groups.at(-1);

  return (
    <section className="world-list" aria-labelledby="academy-lesson-list">
      <h2 id="academy-lesson-list">{copy.village}</h2>
      {lessons.length === 0 && <p>{copy.noLessons}</p>}
      {groups.map((group) => {
        const rows = (
          <ol className="world-lessons">
            {group.lessons.map((lesson) => (
              <LessonRow key={lesson.id} lesson={lesson} number={numberOf.get(lesson.id) ?? 0} pending={pending} onStart={onStart} />
            ))}
          </ol>
        );
        if (!group.journey) return <div key={group.lessons[0].id}>{rows}</div>;
        const { id, title, completed, total } = group.journey;
        return (
          <details key={id} className="world-journey" open={group === currentGroup}>
            <summary className="world-journey__summary">
              <span className="world-journey__title" lang="vi">{title}</span>
              <span className="world-journey__count">{journey.journeyProgress(completed, total)}</span>
              <progress value={completed} max={total} aria-hidden="true" />
            </summary>
            {rows}
          </details>
        );
      })}
    </section>
  );
}
// #endregion
