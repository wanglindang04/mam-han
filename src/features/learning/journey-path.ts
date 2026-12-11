import chunkCatalog from "./journey-chunks.json";
import type { LessonSummary } from "./types";

/*
 * Bố cục bản đồ hành trình cuộn dọc, không giới hạn số bài.
 * Bản đồ ghép từ các "khúc" tranh vẽ liền (lối đi, bãi dừng, cảnh vật, đổ bóng nằm trong tranh),
 * mép trên/dưới của mọi khúc khớp nhau nên xếp nối tiếp bao nhiêu khúc cũng được.
 * Thuần dữ liệu: không phụ thuộc React.
 */

// #region Danh mục khúc tranh
export type ChunkName = keyof typeof chunkCatalog.chunks;
export interface JourneyConfig {
  loopChunks: ChunkName[];
  stopIndexes: Partial<Record<ChunkName, number[]>>;
}

/** Một khúc tranh: bãi dừng, đường lối mòn (tọa độ ảnh gốc) và vị trí bãi dừng trên đường đó. */
type ChunkData = {
  stops: { x: number; y: number }[];
  trail: number[][];
  stopIndexes: number[];
  /** Lòng cát của bãi tròn vẽ sẵn ở từng bãi dừng (đo bằng scripts/build-journey-trails.mjs). */
  clearings?: Clearing[];
};

/** Hình elip của bãi dừng: tâm và bán kính theo hai trục. */
export interface Clearing {
  x: number;
  y: number;
  rx: number;
  ry: number;
}

/** Cỡ bãi khi admin dời trạm tới chỗ tranh không vẽ bãi tròn (trung vị các bãi đã đo). */
const DEFAULT_CLEARING = { rx: 50, ry: 43 };

/** Khúc mở đầu, các khúc lặp vòng ở giữa, khúc sương "còn tiếp" ở cuối. */
const START_CHUNK: ChunkName = "chunk-start";
const LOOP_CHUNKS: readonly ChunkName[] = [
  "chunk-bamboo",
  "chunk-stream",
  "chunk-teahouse",
  "chunk-pagoda",
];
const END_CHUNK: ChunkName = "chunk-mist";

/** Bề ngang tối thiểu của một khúc: trên điện thoại cắt hai bên, giữ dải lối đi ở giữa. */
const MIN_CHUNK_WIDTH = 980;

/**
 * Mép trên/dưới mỗi khúc là dải cỏ + lối đi thẳng giống hệt nhau (130px ảnh gốc mỗi bên).
 * Cho khúc sau chồng lên khúc trước gần hết dải đó và tan dần vào nhau, để không lộ khoảng cỏ trống dài.
 */
const SEAM_OVERLAP = 220;
// #endregion

// #region Kiểu dữ liệu
export interface JourneyTile {
  key: string;
  chunk: ChunkName;
  left: number;
  top: number;
  width: number;
  height: number;
  /** Lật ngang ở vòng lặp lẻ để cảnh không lặp y hệt. */
  mirrored: boolean;
  /** Chiều cao phần chồng lên khúc trước (px hiển thị), 0 với khúc đầu. */
  overlap: number;
}

export interface JourneyStop {
  lesson: LessonSummary;
  x: number;
  y: number;
  /** Bán kính bãi dừng (px hiển thị), để node ôm khít bãi trong tranh. */
  rx: number;
  ry: number;
  /** Vị trí của bãi dừng trên `trail`. */
  trailIndex: number;
}

export interface TrailPoint {
  x: number;
  y: number;
}

/** Bãi dừng còn trống ở khúc cuối: chỗ dành cho bài sẽ mở sau. */
export interface JourneySlot {
  key: string;
  x: number;
  y: number;
  rx: number;
  ry: number;
  trailIndex: number;
}

export interface JourneyLayout {
  width: number;
  height: number;
  /** Bề ngang hiển thị của khúc (dùng để co giãn node theo tranh). */
  chunkWidth: number;
  tiles: JourneyTile[];
  stops: JourneyStop[];
  emptySlots: JourneySlot[];
  /** Đường lối mòn liền mạch qua mọi khúc (px hiển thị), để mascot đi theo. */
  trail: TrailPoint[];
}
// #endregion

/** Thứ tự chồng lớp theo chiều sâu: vật ở thấp hơn trên màn hình thì gần người xem hơn. */
export function depthOf(y: number) {
  return 10 + Math.round(y);
}

// #region Chọn khúc
function chunkSequence(lessonCount: number, config?: JourneyConfig) {
  const loopChunks = config?.loopChunks.length
    ? config.loopChunks
    : LOOP_CHUNKS;
  const stopsPerChunk = chunkCatalog.chunks[START_CHUNK].stops.length;
  const contentChunks = Math.max(1, Math.ceil(lessonCount / stopsPerChunk));
  const sequence: { chunk: ChunkName; mirrored: boolean }[] = [
    { chunk: START_CHUNK, mirrored: false },
  ];
  for (let index = 1; index < contentChunks; index++) {
    const loopIndex = index - 1;
    sequence.push({
      chunk: loopChunks[loopIndex % loopChunks.length],
      mirrored: Math.floor(loopIndex / loopChunks.length) % 2 === 1,
    });
  }
  sequence.push({ chunk: END_CHUNK, mirrored: false });
  return sequence;
}
// #endregion

export function layoutJourney(
  lessons: LessonSummary[],
  viewportWidth: number,
  config?: JourneyConfig,
): JourneyLayout {
  const { width: sourceWidth, height: sourceHeight } = chunkCatalog.size;
  const chunkWidth = Math.max(viewportWidth, MIN_CHUNK_WIDTH);
  const chunkHeight = Math.round((chunkWidth * sourceHeight) / sourceWidth);
  const left = Math.round((viewportWidth - chunkWidth) / 2);
  const overlap = Math.round((SEAM_OVERLAP * chunkWidth) / sourceWidth);

  const tiles: JourneyTile[] = [];
  const stops: JourneyStop[] = [];
  const emptySlots: JourneySlot[] = [];
  let lessonIndex = 0;

  const sequence = chunkSequence(lessons.length, config);
  const trail: TrailPoint[] = [];

  sequence.forEach(({ chunk, mirrored }, order) => {
    const top = order * (chunkHeight - overlap);
    const tileOverlap = order === 0 ? 0 : overlap;
    tiles.push({
      key: `${order}-${chunk}`,
      chunk,
      left,
      top,
      width: chunkWidth,
      height: chunkHeight,
      mirrored,
      overlap: tileOverlap,
    });
    const toScreen = (x: number, y: number) => ({
      x: left + ((mirrored ? sourceWidth - x : x) / sourceWidth) * chunkWidth,
      y: top + (y / sourceHeight) * chunkHeight,
    });

    // Lối mòn: bỏ nửa dải chồng ở mỗi mép để đoạn của khúc trước nối vào khúc sau.
    const original: ChunkData = chunkCatalog.chunks[chunk];
    const custom = config?.stopIndexes[chunk];
    const entry: ChunkData =
      custom?.length === 3
        ? {
            ...original,
            stopIndexes: custom,
            stops: custom.map((index) => ({
              x: original.trail[index][0],
              y: original.trail[index][1],
            })),
          }
        : original;
    // Trạm đúng bãi vẽ sẵn thì dùng kích thước đã đo; trạm admin dời đi thì dùng cỡ mặc định tại chỗ mới.
    const clearingOf = (slotIndex: number): Clearing => {
      const paintedIndex = original.stopIndexes.indexOf(entry.stopIndexes[slotIndex]);
      const painted = original.clearings?.[paintedIndex];
      return painted ?? { ...entry.stops[slotIndex], ...DEFAULT_CLEARING };
    };
    const scale = chunkWidth / sourceWidth;
    const minY = order === 0 ? -1 : SEAM_OVERLAP / 2;
    const maxY =
      order === sequence.length - 1
        ? sourceHeight + 1
        : sourceHeight - SEAM_OVERLAP / 2;
    const trailIndexOf = new Map<number, number>();
    entry.trail.forEach(([x, y], index) => {
      const isStop = entry.stopIndexes.includes(index);
      if (!isStop && (y < minY || y > maxY)) return;
      trailIndexOf.set(index, trail.length);
      trail.push(toScreen(x, y));
    });

    entry.stops.forEach((_, slotIndex) => {
      const clearing = clearingOf(slotIndex);
      const { x, y } = toScreen(clearing.x, clearing.y);
      const rx = clearing.rx * scale;
      const ry = clearing.ry * scale;
      const trailIndex = trailIndexOf.get(entry.stopIndexes[slotIndex]) ?? 0;
      const lesson = lessons[lessonIndex];
      if (lesson) {
        stops.push({ lesson, x, y, rx, ry, trailIndex });
        lessonIndex += 1;
      } else {
        emptySlots.push({ key: `${order}-${slotIndex}`, x, y, rx, ry, trailIndex });
      }
    });
  });

  return {
    width: viewportWidth,
    height: (tiles.at(-1)?.top ?? 0) + chunkHeight,
    chunkWidth,
    tiles,
    stops,
    emptySlots,
    trail,
  };
}
