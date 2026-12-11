import { PaintedIcon } from "@/components/art/PaintedIcon";
import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Spot, type SpotName } from "@/components/art/Spot";
import { Sticker } from "@/components/art/Sticker";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { journeyCopy } from "./journey-copy";
import { useLearner } from "./learner-context";
import { journeyOf, kindSpot } from "./journey-groups";
import { LessonAction, LessonList } from "./LessonList";
import type { LearningHome, LessonSummary } from "./types";

export type JourneyPanel = "stop" | "dashboard";

function stopSpot({ state, kind }: LessonSummary): SpotName {
  if (state === "completed") return "medal";
  if (state === "locked") return "gate";
  return kind ? kindSpot[kind] : "flag";
}

/** Dòng "Hành trình X · 3/10 bài" kèm thanh tiến độ của hành trình chứa bài. */
function JourneyMeter({ lesson, home }: { lesson: LessonSummary; home: LearningHome }) {
  const { locale } = useLearner();
  const journey = journeyOf(lesson, home.journeys);
  if (!journey) return null;
  const words = journeyCopy(locale);
  return (
    <div className="journey-meter">
      <span className="journey-meter__label">
        <span className="dash-label">{words.journeyLabel}</span>
        <strong lang="vi">{journey.title}</strong>
      </span>
      <span className="journey-meter__count">{words.journeyProgress(journey.completed, journey.total)}</span>
      <progress value={journey.completed} max={journey.total} aria-label={`${words.journeyLabel} ${journey.title}`} />
    </div>
  );
}

export function JourneySheet({ panel, home, active, pending, error, onClose, onStart }: {
  panel: JourneyPanel | undefined;
  home: LearningHome;
  active: LessonSummary | undefined;
  pending: string | undefined;
  error: string;
  onClose: () => void;
  onStart: (lessonId: string) => void;
}) {
  const { copy, learner, locale } = useLearner();
  const dialog = useRef<HTMLDialogElement>(null);
  const { lessons, xp, dueCount } = home;
  const done = lessons.filter(({ state }) => state === "completed").length;
  // Trạm người học đang đứng: ưu tiên bài đang học dở, rồi bài sẵn sàng.
  const current = lessons.find(({ state }) => state === "inProgress")
    ?? lessons.find(({ state }) => state === "available");
  const nextLocked = lessons.find(({ state }) => state === "locked");
  const unlockAfter = nextLocked ? lessons[lessons.indexOf(nextLocked) - 1] ?? current : undefined;
  const journey = journeyCopy(locale);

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
            <div className="world-stop-detail" data-state={active.state}>
              <div className="world-stop-detail__head">
                <Spot name={stopSpot(active)} size="5.5rem" />
                <span className="world-stop-detail__status" data-state={active.state}>
                  {active.kind && <span className="world-stop-detail__kind">{journey.lessonKind[active.kind]}</span>}
                  {copy.lessonState[active.state]}
                </span>
              </div>
              <JourneyMeter lesson={active} home={home} />
              <p lang="vi">{active.summary}</p>
              {active.bestScore !== null && <p className="world-stop-detail__score">{copy.bestScore(active.bestScore)}</p>}
              <LessonAction lesson={active} pending={pending} onStart={onStart} />
            </div>
          ) : (
            <div className="world-dashboard">
              <section className="dash-hero tile" data-tone="primary">
                <Sticker pose="map" tint="sun" size="5.5rem" bob className="dash-hero__sticker" />
                <div className="dash-hero__text">
                  <h3>{copy.hello(learner.displayName)}</h3>
                  <Link className="world-goal" to="/onboarding" onClick={() => dialog.current?.close()}>
                    <PaintedIcon name="time" size={20} />
                    {learner.learningProfile ? copy.dailyGoal(learner.learningProfile.dailyMinutes) : copy.onboarding}
                  </Link>
                  <span className="world-stat world-stat--xp"><PaintedIcon name="xp" size={20} />{xp} XP</span>
                </div>
              </section>

              {current ? (
                <section className="dash-here raised" aria-labelledby="dash-here">
                  <Spot name="map" size="5.5rem" className="dash-here__spot" />
                  <span className="dash-label" id="dash-here">{journey.whereAmI}</span>
                  <strong className="dash-here__title" lang="vi">{current.title}</strong>
                  <p lang="vi">{current.summary}</p>
                  <JourneyMeter lesson={current} home={home} />
                  <Button
                    type="button"
                    className="dash-continue"
                    loading={pending === current.id}
                    disabled={!!pending}
                    aria-label={`${journey.continueLearning} · ${current.title}`}
                    onClick={() => onStart(current.id)}
                  >
                    <Icon name="play" size={20} />
                    {journey.continueLearning}
                  </Button>
                </section>
              ) : (
                <section className="dash-here raised">
                  <Spot name="medal" size="5rem" className="dash-here__spot" />
                  <span className="dash-label">{journey.whatNext}</span>
                  <p>{lessons.length > 0 ? journey.allDone : copy.noLessons}</p>
                </section>
              )}

              <div className="dash-rows">
                <Link className="dash-row dash-row--review" to="/review" onClick={() => dialog.current?.close()}>
                  <Spot name="cards" size="3.6rem" />
                  <span className="dash-row__text">
                    <span className="dash-label">{journey.toReview}</span>
                    <strong>{dueCount > 0 ? copy.dueCount(dueCount) : journey.nothingToReview}</strong>
                  </span>
                </Link>
                <div className="dash-row">
                  <Spot name="gate" size="3.6rem" />
                  <span className="dash-row__text">
                    <span className="dash-label">{journey.unlocksNext}</span>
                    {nextLocked ? (
                      <>
                        <strong lang="vi">{nextLocked.title}</strong>
                        <small>{journey.unlockHint(unlockAfter?.title ?? "")}</small>
                      </>
                    ) : (
                      <strong>{journey.noMoreStops}</strong>
                    )}
                  </span>
                </div>
              </div>

              {lessons.length > 0 && (
                <div className="world-progress">
                  <span>{copy.stopsCompleted(done, lessons.length)}</span>
                  <progress value={done} max={lessons.length} aria-label={copy.stops} />
                </div>
              )}
              <LessonList lessons={lessons} journeys={home.journeys} pending={pending} onStart={onStart} />
            </div>
          )}
        </div>
      )}
    </dialog>
  );
}
