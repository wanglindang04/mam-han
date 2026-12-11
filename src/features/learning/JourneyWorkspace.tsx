import { PaintedIcon } from "@/components/art/PaintedIcon";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, messageFor } from "./api";
import { JourneySheet, type JourneyPanel } from "./JourneySheet";
import { journeyCopy } from "./journey-copy";
import { useLearner } from "./learner-context";
import type { LearningHome } from "./types";
import { WorldMap } from "./WorldMap";

export function JourneyWorkspace({ home }: { home: LearningHome }) {
  const { copy, locale } = useLearner();
  const journey = journeyCopy(locale);
  const navigate = useNavigate();
  const [panel, setPanel] = useState<JourneyPanel>();
  const [selection, setSelection] = useState<string>();
  const [pending, setPending] = useState<string>();
  const [error, setError] = useState("");
  const { lessons } = home;
  const active = lessons.find(({ id }) => selection === id)
    ?? lessons.find(({ state }) => state === "inProgress")
    ?? lessons.find(({ state }) => state === "available")
    ?? lessons[0];

  async function start(lessonId: string) {
    if (pending) return;
    setPending(lessonId);
    setError("");
    try {
      const { attemptId } = await api<{ attemptId: string }>(
        `/lessons/${encodeURIComponent(lessonId)}/attempts`, { method: "POST" },
      );
      setPanel(undefined);
      navigate(`/lesson/attempt/${attemptId}`, { state: { fromJourney: true } });
    } catch (cause) {
      setError(messageFor(cause, locale));
    } finally {
      setPending(undefined);
    }
  }

  return (
    <section className="world-workspace" aria-labelledby="world-title">
      <h1 id="world-title" className="sr-only">{copy.worldTitle}</h1>
      <WorldMap lessons={lessons} journeys={home.journeys} selectedId={active?.id} onSelect={(id) => {
        setSelection(id);
        setError("");
        setPanel("stop");
      }} />
      <div className="world-hud" role="group" aria-label={journey.xpTotal}>
        <span className="world-hud__chip world-hud__chip--xp">
          <PaintedIcon name="xp" size={24} />
          <b>{home.xp}</b>
          <small>XP</small>
        </span>
        <Link className="world-hud__chip world-hud__chip--due" to="/review" aria-label={copy.dueCount(home.dueCount)}>
          <PaintedIcon name="review" size={24} />
          <b>{home.dueCount}</b>
        </Link>
      </div>
      <button type="button" className="button button-primary button-md world-dashboard-trigger" aria-haspopup="dialog" onClick={() => {
        setError("");
        setPanel("dashboard");
      }}>
        <PaintedIcon name="progress" size={24} />
        {copy.dashboard}
      </button>
      <JourneySheet
        panel={panel}
        home={home}
        active={active}
        pending={pending}
        error={error}
        onClose={() => setPanel(undefined)}
        onStart={start}
      />
    </section>
  );
}
