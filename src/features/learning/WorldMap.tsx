import { useMemo, type CSSProperties } from "react";
import { Icon } from "@/components/ui/Icon";
import { useLearner } from "./learner-context";
import type { LessonSummary } from "./types";
import { useMapViewport } from "./useMapViewport";
import { WorldRouteLayer } from "./WorldRouteLayer";
import { WorldScenery } from "./WorldScenery";
import layout from "./world-map-layout.json";

export function WorldMap({ lessons, selectedId, onSelect }: {
  lessons: LessonSummary[];
  selectedId: string | undefined;
  onSelect: (id: string) => void;
}) {
  const { copy } = useLearner();
  const { pins, routes } = useMemo(() => {
    const byId = new Map(lessons.map((lesson) => [lesson.id, lesson]));
    const pins = layout.pins.flatMap((pin) => {
      const lesson = byId.get(pin.lessonId);
      return lesson ? [{ ...pin, lesson }] : [];
    });
    const points = new Map(pins.map((pin) => [pin.lessonId, pin]));
    const routes = layout.routes.flatMap(({ from, to, control1, control2 }) => {
      const start = points.get(from);
      const end = points.get(to);
      return start && end ? [{ from: start, to: end, control1, control2, locked: end.lesson.state === "locked" }] : [];
    });
    return { pins, routes };
  }, [lessons]);
  const selectedPoint = pins.find((pin) => pin.lessonId === selectedId) ?? layout.overview;
  const wide = window.matchMedia("(min-width: 60rem)").matches;
  const map = useMapViewport(wide ? layout.overview : selectedPoint);
  const { width, height } = layout.size;

  return (
    <div className="world-map">
      <div
        ref={map.viewport}
        className="world-map__viewport"
        data-dragging={map.isDragging}
        tabIndex={0}
        role="region"
        aria-label={copy.mapViewport}
        aria-describedby="world-map-hint"
        onPointerDown={map.beginDrag}
        onPointerMove={map.moveDrag}
        onPointerUp={map.endDrag}
        onPointerCancel={map.endDrag}
        onLostPointerCapture={map.endDrag}
      >
        <div ref={map.scene} className="world-map__scene" style={{ "--world-zoom": map.zoom } as CSSProperties}>
          <WorldScenery />
          <WorldRouteLayer routes={routes} width={width} height={height} />
          {pins.map(({ x, y, lesson }) => (
            <button
              key={lesson.id}
              type="button"
              className="world-pin"
              data-state={lesson.state}
              style={{ left: `${x * 100}%`, top: `${y * 100}%` }}
              aria-label={`${copy.selectStop(lesson.title)} · ${copy.lessonState[lesson.state]}`}
              aria-pressed={lesson.id === selectedId}
              aria-haspopup="dialog"
              onClick={() => onSelect(lesson.id)}
            >
              <span className="world-pin__icon">
                <Icon name={lesson.state === "completed" ? "check" : lesson.state === "locked" ? "lock" : "book"} size={23} />
              </span>
              <span className="world-pin__title" lang="vi">{lesson.title}</span>
            </button>
          ))}
        </div>
      </div>
      <span className="world-map__place"><Icon name="mountain" size={19} />{copy.village}</span>
      <span className="world-map__gesture" aria-hidden="true">{copy.swipeMap}</span>
      <p id="world-map-hint" className="sr-only">{copy.mapHint}</p>
      <div className="world-map__controls" role="group" aria-label={copy.mapControls}>
        <button type="button" title={copy.zoomIn} aria-label={copy.zoomIn} disabled={!map.canZoomIn} onClick={() => map.zoomBy(1)}>+</button>
        <button type="button" title={copy.zoomOut} aria-label={copy.zoomOut} disabled={!map.canZoomOut} onClick={() => map.zoomBy(-1)}>−</button>
        <button type="button" title={copy.centerMap} aria-label={copy.centerMap} onClick={() => map.recenter(selectedPoint)}>
          <Icon name="locate" size={19} />
        </button>
      </div>
    </div>
  );
}
