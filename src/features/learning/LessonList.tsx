import { Button } from "@/components/ui/Button";
import { Spot, type SpotName } from "@/components/art/Spot";
import { journeyCopy } from "./journey-copy";
import { useLearner } from "./learner-context";
import type { LessonSummary } from "./types";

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

function stateSpot(state: LessonSummary["state"]): SpotName {
  if (state === "completed") return "medal";
  if (state === "locked") return "gate";
  return "book";
}

export function LessonList({ lessons, pending, onStart }: LessonControls & { lessons: LessonSummary[] }) {
  const { copy, locale } = useLearner();
  const journey = journeyCopy(locale);
  return (
    <section className="world-list" aria-labelledby="academy-lesson-list">
      <h2 id="academy-lesson-list">{copy.village}</h2>
      {lessons.length === 0 ? <p>{copy.noLessons}</p> : (
        <ol className="world-lessons">
          {lessons.map((lesson, index) => (
            <li
              className="world-lesson"
              data-state={lesson.state}
              key={lesson.id}
            >
              <Spot name={stateSpot(lesson.state)} size="3.2rem" className="world-lesson__spot" />
              <div className="world-lesson__text">
                <span className="world-lesson__eyebrow">{journey.stopNumber(index + 1)} · {copy.lessonState[lesson.state]}</span>
                <h3 lang="vi">{lesson.title}</h3>
                <p lang="vi">{lesson.summary}</p>
                {lesson.bestScore !== null && <p className="world-lesson__score">{copy.bestScore(lesson.bestScore)}</p>}
              </div>
              <LessonAction lesson={lesson} pending={pending} onStart={onStart} />
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
