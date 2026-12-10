import { Button } from "@/components/ui/Button";
import { useLearner } from "./learner-context";
import type { LessonSummary } from "./types";

type LessonControls = { pending?: string; onStart: (lessonId: string) => void };

export function LessonAction({ lesson, pending, onStart }: LessonControls & { lesson: LessonSummary }) {
  const { copy } = useLearner();
  return (
    <Button
      type="button"
      variant={lesson.state === "completed" ? "secondary" : "primary"}
      loading={pending === lesson.id}
      disabled={lesson.state === "locked" || !!pending}
      aria-label={`${copy[lesson.state]} · ${lesson.title}`}
      onClick={() => onStart(lesson.id)}
    >
      {copy[lesson.state]}
    </Button>
  );
}

export function LessonList({ lessons, pending, onStart }: LessonControls & { lessons: LessonSummary[] }) {
  const { copy } = useLearner();
  return (
    <section className="world-list" aria-labelledby="academy-lesson-list">
      <h2 id="academy-lesson-list">{copy.village}</h2>
      {lessons.length === 0 ? <p>{copy.noLessons}</p> : (
        <ol className="academy-list">
          {lessons.map((lesson) => (
            <li className="academy-panel academy-lesson" key={lesson.id}>
              <div>
                <h3 lang="vi">{lesson.title}</h3>
                <p lang="vi">{lesson.summary}</p>
                {lesson.bestScore !== null && <p className="academy-muted">{copy.bestScore(lesson.bestScore)}</p>}
              </div>
              <LessonAction lesson={lesson} pending={pending} onStart={onStart} />
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
