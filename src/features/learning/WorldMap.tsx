import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { Icon } from "@/components/ui/Icon";
import { PaintedIcon } from "@/components/art/PaintedIcon";
import {
  depthOf,
  layoutJourney,
  type JourneyLayout,
  type JourneyConfig,
} from "./journey-path";
import { useApiResource } from "./useApiResource";
import { useLearner } from "./learner-context";
import { TigerGuide } from "./TigerGuide";
import type { LessonSummary } from "./types";

// #region Ảnh node theo trạng thái
const platformByState: Record<LessonSummary["state"], string> = {
  available: "node-open",
  inProgress: "node-open",
  completed: "node-done",
  locked: "node-locked",
};

function isCurrent(lesson: LessonSummary) {
  return lesson.state === "inProgress" || lesson.state === "available";
}
// #endregion

// #region Lớp tranh nền: các khúc bản đồ vẽ liền + bãi dừng còn trống
function JourneyTiles({ layout }: { layout: JourneyLayout }) {
  return (
    <>
      {layout.tiles.map((tile, order) => (
        <img
          key={tile.key}
          className="journey-tile"
          data-mirrored={tile.mirrored || undefined}
          src={`/art/world/${tile.chunk}.webp`}
          alt=""
          draggable={false}
          loading={order < 2 ? "eager" : "lazy"}
          decoding="async"
          style={
            {
              left: tile.left,
              top: tile.top,
              width: tile.width,
              height: tile.height,
              "--seam": `${tile.overlap}px`,
            } as CSSProperties
          }
        />
      ))}
      {layout.emptySlots.map((slot) => (
        <img
          key={slot.key}
          className="journey-slot"
          src="/art/world/node-locked.webp"
          alt=""
          draggable={false}
          style={{ left: slot.x, top: slot.y }}
        />
      ))}
    </>
  );
}
// #endregion

// #region Tiền cảnh: cành đào trôi chậm hơn bản đồ (parallax)
function JourneyForeground({ scroll }: { scroll: number }) {
  return (
    <div
      className="journey-foreground"
      aria-hidden="true"
      style={{ "--journey-scroll": scroll } as CSSProperties}
    >
      <img
        className="journey-foreground__branch"
        src="/art/world/fg-branch.webp"
        alt=""
      />
    </div>
  );
}
// #endregion

export function WorldMap({
  lessons,
  selectedId,
  onSelect,
}: {
  lessons: LessonSummary[];
  selectedId: string | undefined;
  onSelect: (id: string) => void;
}) {
  const { copy } = useLearner();
  const configured = useApiResource<{ config: JourneyConfig }>(
    "/learning/journey-config",
  );
  const viewport = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [scroll, setScroll] = useState(0);
  const layout = useMemo(
    () =>
      width
        ? layoutJourney(lessons, width, configured.data?.config)
        : undefined,
    [lessons, width, configured.data],
  );
  const currentStop =
    layout?.stops.find(({ lesson }) => isCurrent(lesson)) ?? layout?.stops[0];
  const selectedStop =
    layout?.stops.find(({ lesson }) => lesson.id === selectedId) ?? currentStop;

  // Bề ngang khung nhìn quyết định cỡ khúc tranh.
  useLayoutEffect(() => {
    const element = viewport.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) =>
      setWidth(Math.round(entry.contentRect.width)),
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  function scrollToStop(
    stop = selectedStop,
    behavior: ScrollBehavior = "smooth",
  ) {
    const element = viewport.current;
    if (!element || !stop) return;
    element.scrollTo({ top: stop.y - element.clientHeight / 2, behavior });
  }

  // Mở bản đồ tại trạm đang học.
  const scrolledOnce = useRef(false);
  useLayoutEffect(() => {
    if (!layout || scrolledOnce.current) return;
    scrolledOnce.current = true;
    scrollToStop(currentStop, "instant");
  });

  // Vị trí cuộn cho lớp tiền cảnh, gom theo khung hình.
  useEffect(() => {
    const element = viewport.current;
    if (!element) return;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setScroll(element.scrollTop));
    };
    element.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      element.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div className="world-map">
      <div
        ref={viewport}
        className="world-map__viewport"
        tabIndex={0}
        role="region"
        aria-label={copy.mapViewport}
        aria-describedby="world-map-hint"
      >
        {layout && (
          <div
            className="journey-scene"
            style={
              {
                height: layout.height,
                "--node-size": `${Math.round(layout.chunkWidth * 0.085)}px`,
              } as CSSProperties
            }
          >
            <JourneyTiles layout={layout} />
            {currentStop && (
              <TigerGuide
                trail={layout.trail}
                trailIndex={currentStop.trailIndex}
                nodeSize={Math.round(layout.chunkWidth * 0.085)}
                centerX={layout.width / 2}
              />
            )}
            {layout.stops.map(({ x, y, lesson }) => {
              const current = isCurrent(lesson);
              return (
                <button
                  key={lesson.id}
                  type="button"
                  className="world-pin"
                  data-state={lesson.state}
                  data-current={current || undefined}
                  style={{ left: x, top: y, zIndex: depthOf(y) }}
                  aria-label={`${copy.selectStop(lesson.title)} · ${copy.lessonState[lesson.state]}`}
                  aria-pressed={lesson.id === selectedId}
                  aria-haspopup="dialog"
                  onClick={() => onSelect(lesson.id)}
                >
                  {current && (
                    <img
                      className="world-pin__glow"
                      src="/art/world/node-glow.webp"
                      alt=""
                    />
                  )}
                  <img
                    className="world-pin__platform"
                    src={`/art/world/${platformByState[lesson.state]}.webp`}
                    alt=""
                  />
                  {lesson.state !== "locked" && (
                    <span className="world-pin__icon">
                      <PaintedIcon
                        name={lesson.state === "completed" ? "done" : "lesson"}
                        size={46}
                      />
                    </span>
                  )}
                  <span className="world-pin__title" lang="vi">
                    {lesson.title}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
      <JourneyForeground scroll={scroll} />
      <span className="world-map__place">
        <PaintedIcon name="village" size={24} />
        {copy.village}
      </span>
      <p id="world-map-hint" className="sr-only">
        {copy.mapHint}
      </p>
      <button
        type="button"
        className="world-map__recenter"
        title={copy.centerMap}
        aria-label={copy.centerMap}
        onClick={() => scrollToStop()}
      >
        <Icon name="locate" size={22} />
      </button>
    </div>
  );
}
