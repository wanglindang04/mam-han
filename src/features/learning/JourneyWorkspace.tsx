import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Icon } from "@/components/ui/Icon";
import { api, messageFor } from "./api";
import { JourneySheet, type JourneyPanel } from "./JourneySheet";
import { useLearner } from "./learner-context";
import type { LearningHome } from "./types";
import { WorldMap } from "./WorldMap";

export function JourneyWorkspace({ home }: { home: LearningHome }) {
  const { copy, locale } = useLearner();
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
      <WorldMap lessons={lessons} selectedId={active?.id} onSelect={(id) => {
        setSelection(id);
        setError("");
        setPanel("stop");
      }} />
      <button type="button" className="world-dashboard-trigger" aria-haspopup="dialog" onClick={() => {
        setError("");
        setPanel("dashboard");
      }}>
        <Icon name="list" size={19} />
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
