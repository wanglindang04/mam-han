import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Icon } from "@/components/ui/Icon";
import { useLearner } from "./learner-context";
import { LessonAction, LessonList } from "./LessonList";
import type { LearningHome, LessonSummary } from "./types";

export type JourneyPanel = "stop" | "dashboard";

export function JourneySheet({ panel, home, active, pending, error, onClose, onStart }: {
  panel: JourneyPanel | undefined;
  home: LearningHome;
  active: LessonSummary | undefined;
  pending: string | undefined;
  error: string;
  onClose: () => void;
  onStart: (lessonId: string) => void;
}) {
  const { copy, learner } = useLearner();
  const dialog = useRef<HTMLDialogElement>(null);
  const { lessons, xp, dueCount } = home;
  const done = lessons.filter(({ state }) => state === "completed").length;

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (panel && !element.open) element.showModal();
    else if (!panel && element.open) element.close();
  }, [panel]);

  return (
    <dialog
      className="world-sheet"
      data-panel={panel}
      ref={dialog}
      aria-labelledby="world-sheet-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) dialog.current?.close();
      }}
    >
      {panel && (
        <div className="world-sheet__body">
          <header className="world-sheet__header">
            <h2 id="world-sheet-title" lang={panel === "stop" ? "vi" : undefined}>
              {panel === "stop" ? active?.title : copy.dashboard}
            </h2>
            <button type="button" className="world-sheet__close" aria-label={copy.closePanel} onClick={() => dialog.current?.close()}>
              <Icon name="close" size={21} />
            </button>
          </header>
          {error && <p className="academy-error" role="alert">{error}</p>}
          {panel === "stop" && active ? (
            <div className="world-stop-detail">
              <span className="world-stop-detail__status" data-state={active.state}>{copy.lessonState[active.state]}</span>
              <p lang="vi">{active.summary}</p>
              {active.bestScore !== null && <p className="academy-muted">{copy.bestScore(active.bestScore)}</p>}
              <LessonAction lesson={active} pending={pending} onStart={onStart} />
            </div>
          ) : (
            <div className="world-dashboard">
              <div>
                <h3>{copy.hello(learner.displayName)}</h3>
                <Link className="world-goal" to="/onboarding" onClick={() => dialog.current?.close()}>
                  <Icon name="clock" size={17} />
                  {learner.learningProfile ? copy.dailyGoal(learner.learningProfile.dailyMinutes) : copy.onboarding}
                </Link>
              </div>
              <div className="world-stats">
                <span className="world-stat world-stat--xp"><Icon name="spark" size={18} />{xp} XP</span>
                <Link className="world-stat" to="/review" onClick={() => dialog.current?.close()}>
                  <Icon name="cards" size={19} />{copy.dueCount(dueCount)}
                </Link>
              </div>
              {lessons.length > 0 && (
                <div className="world-progress">
                  <span>{copy.stopsCompleted(done, lessons.length)}</span>
                  <progress value={done} max={lessons.length} aria-label={copy.stops} />
                </div>
              )}
              <LessonList lessons={lessons} pending={pending} onStart={onStart} />
            </div>
          )}
        </div>
      )}
    </dialog>
  );
}
