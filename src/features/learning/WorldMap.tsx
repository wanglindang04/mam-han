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
import { journeyCopy } from "./journey-copy";
import { journeyOf, kindSpot } from "./journey-groups";
import { TigerGuide } from "./TigerGuide";
import type { JourneySummary, LessonSummary } from "./types";

// #region Node: dùng chính bãi tròn vẽ trong tranh, trạng thái thể hiện bằng hiệu ứng ôm khít bãi
/**
 * Ảnh đánh dấu trên bãi: bài đã xong là huy hiệu; luyện tập và kiểm tra luôn hiện đồ vật riêng
 * (khi khóa thì CSS làm xám) để thấy trước các mốc; bài học từ khi khóa là ổ khóa.
 */
function markerSrc({ state, kind }: LessonSummary) {
  if (state === "completed") return "/art/icons/icon-done.webp";
  if (kind === "quiz" || kind === "test") return `/art/spots/spot-${kindSpot[kind]}.webp`;
  if (state === "locked") return "/art/icons/icon-lock.webp";
  return "/art/icons/icon-lesson.webp";
}

/** Biến CSS cho hình elip bãi dừng (px hiển thị). */
function clearingStyle(x: number, y: number, rx: number, ry: number) {
  return { left: x, top: y, "--rx": `${rx}px`, "--ry": `${ry}px`, zIndex: depthOf(y) } as CSSProperties;
}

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
        <span
          key={slot.key}
          className="journey-slot"
          aria-hidden="true"
          style={clearingStyle(slot.x, slot.y, slot.rx, slot.ry)}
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
  journeys,
  selectedId,
  onSelect,
}: {
  lessons: LessonSummary[];
  /** Hành trình của các bài: chip góc trái hiện hành trình đang học và tiến độ. */
  journeys?: JourneySummary[];
  selectedId: string | undefined;
  onSelect: (id: string) => void;
}) {
  const { copy, locale } = useLearner();
  const currentLesson = lessons.find(isCurrent) ?? lessons.at(-1);
  const place = journeyOf(currentLesson, journeys);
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
            style={{ height: layout.height }}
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
            {layout.stops.map(({ x, y, rx, ry, lesson }) => {
              const current = isCurrent(lesson);
              return (
                <button
                  key={lesson.id}
                  type="button"
                  className="world-pin"
                  data-state={lesson.state}
                  data-kind={lesson.kind}
                  data-current={current || undefined}
                  style={clearingStyle(x, y, rx, ry)}
                  aria-label={`${copy.selectStop(lesson.title)} · ${copy.lessonState[lesson.state]}`}
                  aria-pressed={lesson.id === selectedId}
                  aria-haspopup="dialog"
                  onClick={() => onSelect(lesson.id)}
                >
                  <span className="world-pin__clearing" />
                  <span className="world-pin__marker">
                    <img
                      className="painted-icon"
                      src={markerSrc(lesson)}
                      width={Math.round(rx * 1.15)}
                      height={Math.round(rx * 1.15)}
                      alt=""
                      draggable={false}
                    />
                  </span>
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
        {place ? (
          <>
            <span lang="vi">{place.title}</span>
            <small className="world-map__place-count">
              <span aria-hidden="true">{place.completed}/{place.total}</span>
              <span className="sr-only">{journeyCopy(locale).journeyProgress(place.completed, place.total)}</span>
            </small>
          </>
        ) : copy.village}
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
