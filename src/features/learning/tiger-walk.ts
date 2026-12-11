import type { TrailPoint } from "./journey-path";

/*
 * Tính đường đi của Tiểu Hổ dọc lối mòn: độ dài cộng dồn, vị trí theo quãng đường,
 * chỗ đứng cạnh bãi dừng. Thuần dữ liệu, không phụ thuộc React.
 */

// #region Độ dài đường
/** Quãng đường cộng dồn tới từng điểm của lối mòn. */
export function trailDistances(trail: TrailPoint[]) {
  const distances = [0];
  for (let index = 1; index < trail.length; index += 1) {
    const previous = trail[index - 1];
    const point = trail[index];
    distances.push(distances[index - 1] + Math.hypot(point.x - previous.x, point.y - previous.y));
  }
  return distances;
}

/** Vị trí trên lối mòn ở quãng đường `distance`, kèm hướng ngang để hổ quay mặt đúng chiều. */
export function pointAtDistance(trail: TrailPoint[], distances: number[], distance: number) {
  if (!trail.length) return { x: 0, y: 0, headingX: 1 };
  const clamped = Math.min(Math.max(distance, 0), distances.at(-1) ?? 0);
  let index = 1;
  while (index < distances.length - 1 && distances[index] < clamped) index += 1;
  const start = trail[index - 1] ?? trail[0];
  const end = trail[index] ?? start;
  const span = distances[index] - distances[index - 1] || 1;
  const progress = (clamped - distances[index - 1]) / span;
  return {
    x: start.x + (end.x - start.x) * progress,
    y: start.y + (end.y - start.y) * progress,
    headingX: Math.sign(end.x - start.x) || 1,
  };
}
// #endregion

// #region Chỗ đứng và lộ trình
/**
 * Chỗ hổ đứng: trên bãi cỏ cạnh bệ đá (phía rộng hơn của màn hình), chân hơi thấp hơn tâm bệ,
 * quay mặt về phía bệ.
 */
export function restingSpot(stop: TrailPoint, nodeSize: number, centerX: number) {
  const side = stop.x <= centerX ? 1 : -1;
  return { x: stop.x + side * nodeSize * 0.95, y: stop.y + nodeSize * 0.18, facing: -side };
}

/** Lộ trình đi bộ: rời chỗ đứng cũ → lên lối mòn → đi theo lối mòn → bước ra chỗ đứng mới. */
export function walkRoute(trail: TrailPoint[], fromIndex: number, toIndex: number, nodeSize: number, centerX: number) {
  const from = restingSpot(trail[fromIndex], nodeSize, centerX);
  const to = restingSpot(trail[toIndex], nodeSize, centerX);
  const step = fromIndex <= toIndex ? 1 : -1;
  const along: TrailPoint[] = [];
  for (let index = fromIndex; index !== toIndex + step; index += step) along.push(trail[index]);
  // Bỏ vài điểm sát tâm hai bệ để hổ đi vòng qua mép bệ, không giẫm lên bệ.
  const trimmed = along.length > 6 ? along.slice(2, -2) : along;
  return { points: [from, ...trimmed, to], facing: to.facing };
}

/** Thời gian đi bộ theo độ dài, có trần để quãng dài không quá lâu. */
export function walkDuration(length: number) {
  return Math.min(5200, Math.max(900, Math.abs(length) * 5.5));
}

export function easeInOut(progress: number) {
  return progress < 0.5 ? 2 * progress * progress : 1 - (-2 * progress + 2) ** 2 / 2;
}
// #endregion
