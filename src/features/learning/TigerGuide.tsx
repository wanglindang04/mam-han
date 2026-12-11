// Tiểu Hổ 2.5D trên bản đồ: ráp từ các lớp tranh vẽ (chân, thân, đầu, đuôi, khăn),
// đứng cạnh trạm đang học, tự đi dọc lối mòn khi trạm hiện tại đổi, bấm vào thì nhảy mừng.
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import rig from "./tiger-rig.json";
import { depthOf, type TrailPoint } from "./journey-path";
import { easeInOut, pointAtDistance, trailDistances, walkDuration, walkRoute } from "./tiger-walk";

const storageKey = "mam-han-tiger-trail";

type Pose = "idle" | "walk" | "hop";

// #region Ghi nhớ trạm hổ đứng lần trước (để lần sau đi bộ từ đó tới trạm mới)
function readLastStop() {
  try {
    const value = Number(localStorage.getItem(storageKey) ?? Number.NaN);
    return Number.isInteger(value) && value >= 0 ? value : undefined;
  } catch {
    return undefined;
  }
}

function saveLastStop(trailIndex: number) {
  try {
    localStorage.setItem(storageKey, String(trailIndex));
  } catch {
    // Trình duyệt chặn lưu trữ: hổ chỉ không nhớ được chỗ cũ.
  }
}

function prefersReducedMotion() {
  return typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
}
// #endregion

export function TigerGuide({ trail, trailIndex, nodeSize, centerX }: {
  trail: TrailPoint[];
  /** Vị trí trên lối mòn của trạm đang học. */
  trailIndex: number;
  nodeSize: number;
  /** Giữa màn hình: hổ đứng về phía rộng hơn của bệ. */
  centerX: number;
}) {
  // Lần đầu mở bản đồ sau khi học xong bài trước: đi từ trạm cũ tới trạm mới.
  const [startIndex] = useState(() => {
    const last = readLastStop();
    return last !== undefined && last < trailIndex ? last : trailIndex;
  });
  const route = useMemo(
    () => walkRoute(trail, startIndex, trailIndex, nodeSize, centerX),
    [trail, startIndex, trailIndex, nodeSize, centerX],
  );
  const distances = useMemo(() => trailDistances(route.points), [route]);
  const total = distances.at(-1) ?? 0;
  const walks = startIndex !== trailIndex && !prefersReducedMotion();

  const [progress, setProgress] = useState(walks ? 0 : 1);
  const [pose, setPose] = useState<Pose>("idle");
  const [facing, setFacing] = useState(walks ? 1 : route.facing);
  const frame = useRef(0);
  const arrived = useRef(!walks);

  // #region Đi bộ tới trạm mới
  useEffect(() => {
    saveLastStop(trailIndex);
    // Đổi cỡ màn hình sau khi đã tới nơi thì chỉ đặt lại chỗ đứng, không đi lại từ đầu.
    if (!walks || arrived.current) {
      setProgress(1);
      setFacing(route.facing);
      return;
    }
    const duration = walkDuration(total);
    let startTime: number | undefined;
    const step = (time: number) => {
      startTime ??= time;
      const linear = Math.min(1, (time - startTime) / duration);
      const distance = total * easeInOut(linear);
      const here = pointAtDistance(route.points, distances, distance);
      const ahead = pointAtDistance(route.points, distances, distance + 8);
      if (Math.abs(ahead.x - here.x) > 0.5) setFacing(Math.sign(ahead.x - here.x));
      setProgress(easeInOut(linear));
      if (linear < 1) {
        frame.current = requestAnimationFrame(step);
      } else {
        arrived.current = true;
        setFacing(route.facing);
        setPose("idle");
      }
    };
    // Đợi bản đồ hiện ra rồi mới bước đi.
    const delay = window.setTimeout(() => {
      setPose("walk");
      frame.current = requestAnimationFrame(step);
    }, 600);
    return () => {
      window.clearTimeout(delay);
      cancelAnimationFrame(frame.current);
    };
  }, [walks, total, route, distances, trailIndex]);
  // #endregion

  function hop() {
    if (pose !== "idle" || prefersReducedMotion()) return;
    setPose("hop");
    window.setTimeout(() => setPose("idle"), 700);
  }

  const position = pointAtDistance(route.points, distances, total * progress);
  const width = nodeSize * 1.2;
  const height = width * (rig.height / rig.width);
  const style = {
    left: position.x,
    top: position.y,
    width,
    height,
    zIndex: depthOf(position.y),
    "--tiger-facing": facing,
    "--tiger-ground": `${rig.ground * 100}%`,
  } as CSSProperties;

  return (
    // Trang trí thuần túy (trạm học đã có nút riêng) nên ẩn khỏi trình đọc màn hình; bấm chuột để hổ nhảy.
    <div className="tiger-guide" data-pose={pose} style={style} aria-hidden="true" onClick={hop}>
      <span className="tiger-guide__shadow" />
      <span className="tiger-guide__rig">
        {rig.parts.map((part) => (
          <img
            key={part.name}
            className={`tiger-part tiger-part--${part.name}`}
            src={`/art/tiger/${part.name}.webp`}
            alt=""
            draggable={false}
            style={{ transformOrigin: `${part.pivot[0] * 100}% ${part.pivot[1] * 100}%` }}
          />
        ))}
      </span>
    </div>
  );
}
