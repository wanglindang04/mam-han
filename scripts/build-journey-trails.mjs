// Trích đường lối mòn trong từng khúc tranh bản đồ để Tiểu Hổ đi đúng trên đường cát.
// Cách làm: thu nhỏ tranh, coi điểm ảnh màu cát là "dễ đi", cỏ là "khó đi", rồi tìm đường
// ngắn nhất (Dijkstra) qua: mép trên → các bãi dừng → mép dưới. Kết quả ghi vào
// assets/source/world/chunks.json và src/features/learning/journey-chunks.json (trường `trail`).
//
// Chạy: node scripts/build-journey-trails.mjs
import { readFileSync, writeFileSync } from "node:fs";
import sharp from "sharp";

const sourceFile = "assets/source/world/chunks.json";
const appFile = "src/features/learning/journey-chunks.json";
const scale = 4; // tìm đường trên lưới nhỏ hơn 4 lần
const sandCost = 1;
const grassCost = 30;
const seamX = 768;

// #region Bản đồ chi phí
function isSand(red, green, blue) {
  return red > 215 && green > 150 && green < 230 && blue > 50 && blue < 150 && red - blue > 90;
}

async function loadCostGrid(chunk) {
  const { data, info } = await sharp(`assets/source/world/${chunk}.png`)
    .removeAlpha()
    .resize({ width: Math.round(1536 / scale), height: Math.round(1024 / scale), kernel: "nearest" })
    .raw()
    .toBuffer({ resolveWithObject: true });
  const cost = new Float32Array(info.width * info.height);
  for (let index = 0; index < cost.length; index += 1) {
    const [red, green, blue] = [data[index * 3], data[index * 3 + 1], data[index * 3 + 2]];
    cost[index] = isSand(red, green, blue) ? sandCost : grassCost;
  }
  return { cost, width: info.width, height: info.height };
}
// #endregion

// #region Dijkstra trên lưới 8 hướng
function shortestPath(grid, from, to) {
  const { cost, width, height } = grid;
  const start = from.y * width + from.x;
  const goal = to.y * width + to.x;
  const distance = new Float64Array(cost.length).fill(Infinity);
  const previous = new Int32Array(cost.length).fill(-1);
  const heap = [[0, start]];
  distance[start] = 0;
  const steps = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, Math.SQRT2], [1, -1, Math.SQRT2], [-1, 1, Math.SQRT2], [-1, -1, Math.SQRT2]];

  while (heap.length) {
    const [current, node] = popMin(heap);
    if (node === goal) break;
    if (current > distance[node]) continue;
    const x = node % width;
    const y = Math.floor(node / width);
    for (const [dx, dy, length] of steps) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
      const next = ny * width + nx;
      const candidate = current + length * cost[next];
      if (candidate < distance[next]) {
        distance[next] = candidate;
        previous[next] = node;
        pushHeap(heap, [candidate, next]);
      }
    }
  }

  const path = [];
  for (let node = goal; node !== -1; node = previous[node]) path.push({ x: node % width, y: Math.floor(node / width) });
  return path.reverse();
}

function pushHeap(heap, item) {
  heap.push(item);
  let index = heap.length - 1;
  while (index > 0) {
    const parent = (index - 1) >> 1;
    if (heap[parent][0] <= heap[index][0]) break;
    [heap[parent], heap[index]] = [heap[index], heap[parent]];
    index = parent;
  }
}

function popMin(heap) {
  const top = heap[0];
  const last = heap.pop();
  if (heap.length) {
    heap[0] = last;
    let index = 0;
    for (;;) {
      const left = index * 2 + 1;
      const right = left + 1;
      let smallest = index;
      if (left < heap.length && heap[left][0] < heap[smallest][0]) smallest = left;
      if (right < heap.length && heap[right][0] < heap[smallest][0]) smallest = right;
      if (smallest === index) break;
      [heap[smallest], heap[index]] = [heap[index], heap[smallest]];
      index = smallest;
    }
  }
  return top;
}
// #endregion

// #region Làm mượt và giản lược
function smooth(points, radius = 3) {
  return points.map((point, index) => {
    if (index === 0 || index === points.length - 1) return point;
    const window = points.slice(Math.max(0, index - radius), index + radius + 1);
    return {
      x: window.reduce((total, item) => total + item.x, 0) / window.length,
      y: window.reduce((total, item) => total + item.y, 0) / window.length,
    };
  });
}

/** Giữ điểm cách nhau ít nhất `gap` px (theo kích thước tranh gốc). */
function thin(points, gap = 18) {
  const kept = [points[0]];
  for (const point of points.slice(1, -1)) {
    const last = kept.at(-1);
    if (Math.hypot(point.x - last.x, point.y - last.y) >= gap) kept.push(point);
  }
  kept.push(points.at(-1));
  return kept;
}
// #endregion

async function buildTrail(chunk, stops) {
  const grid = await loadCostGrid(chunk);
  const toGrid = (point) => ({
    x: Math.min(grid.width - 1, Math.round(point.x / scale)),
    y: Math.min(grid.height - 1, Math.round(point.y / scale)),
  });
  const waypoints = [{ x: seamX, y: 0 }, ...stops, { x: seamX, y: 1023 }];
  const trail = [];
  const stopIndexes = [];
  for (let index = 0; index < waypoints.length - 1; index += 1) {
    const leg = shortestPath(grid, toGrid(waypoints[index]), toGrid(waypoints[index + 1]))
      .map((point) => ({ x: point.x * scale + scale / 2, y: point.y * scale + scale / 2 }));
    const smoothLeg = thin(smooth(leg, 4));
    // Đầu và cuối mỗi chặng là đúng bãi dừng/mép tranh, không lệch theo lưới.
    smoothLeg[0] = waypoints[index];
    smoothLeg[smoothLeg.length - 1] = waypoints[index + 1];
    if (trail.length) smoothLeg.shift();
    trail.push(...smoothLeg);
    if (index < stops.length) stopIndexes.push(trail.length - 1);
  }
  return {
    trail: trail.map((point) => [Math.round(point.x), Math.round(point.y)]),
    stopIndexes,
  };
}

const source = JSON.parse(readFileSync(sourceFile, "utf8"));
for (const [chunk, entry] of Object.entries(source.chunks)) {
  const { trail, stopIndexes } = await buildTrail(chunk, entry.stops);
  entry.trail = trail;
  entry.stopIndexes = stopIndexes;
  console.log(`${chunk}: ${trail.length} điểm, bãi dừng ở ${stopIndexes.join(", ") || "—"}`);
}
writeFileSync(sourceFile, `${JSON.stringify(source, null, 2)}\n`);
writeFileSync(appFile, `${JSON.stringify(source, null, 2)}\n`);
