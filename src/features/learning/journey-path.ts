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

/** Khúc mở đầu, các khúc lặp vòng ở giữa, khúc sương "còn tiếp" ở cuối. */
const START_CHUNK: ChunkName = "chunk-start";
const LOOP_CHUNKS: readonly ChunkName[] = ["chunk-bamboo", "chunk-stream", "chunk-teahouse", "chunk-pagoda"];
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
}

/** Bãi dừng còn trống ở khúc cuối: chỗ dành cho bài sẽ mở sau. */
export interface JourneySlot {
  key: string;
  x: number;
  y: number;
}

export interface JourneyLayout {
  width: number;
  height: number;
  /** Bề ngang hiển thị của khúc (dùng để co giãn node theo tranh). */
  chunkWidth: number;
  tiles: JourneyTile[];
  stops: JourneyStop[];
  emptySlots: JourneySlot[];
}
// #endregion

// #region Chọn khúc
function chunkSequence(lessonCount: number) {
  const stopsPerChunk = chunkCatalog.chunks[START_CHUNK].stops.length;
  const contentChunks = Math.max(1, Math.ceil(lessonCount / stopsPerChunk));
  const sequence: { chunk: ChunkName; mirrored: boolean }[] = [{ chunk: START_CHUNK, mirrored: false }];
  for (let index = 1; index < contentChunks; index++) {
    const loopIndex = index - 1;
    sequence.push({
      chunk: LOOP_CHUNKS[loopIndex % LOOP_CHUNKS.length],
      mirrored: Math.floor(loopIndex / LOOP_CHUNKS.length) % 2 === 1,
    });
  }
  sequence.push({ chunk: END_CHUNK, mirrored: false });
  return sequence;
}
// #endregion

export function layoutJourney(lessons: LessonSummary[], viewportWidth: number): JourneyLayout {
  const { width: sourceWidth, height: sourceHeight } = chunkCatalog.size;
  const chunkWidth = Math.max(viewportWidth, MIN_CHUNK_WIDTH);
  const chunkHeight = Math.round((chunkWidth * sourceHeight) / sourceWidth);
  const left = Math.round((viewportWidth - chunkWidth) / 2);
  const overlap = Math.round((SEAM_OVERLAP * chunkWidth) / sourceWidth);

  const tiles: JourneyTile[] = [];
  const stops: JourneyStop[] = [];
  const emptySlots: JourneySlot[] = [];
  let lessonIndex = 0;

  chunkSequence(lessons.length).forEach(({ chunk, mirrored }, order) => {
    const top = order * (chunkHeight - overlap);
    const tileOverlap = order === 0 ? 0 : overlap;
    tiles.push({ key: `${order}-${chunk}`, chunk, left, top, width: chunkWidth, height: chunkHeight, mirrored, overlap: tileOverlap });

    chunkCatalog.chunks[chunk].stops.forEach((point, slotIndex) => {
      const relativeX = mirrored ? sourceWidth - point.x : point.x;
      const x = left + (relativeX / sourceWidth) * chunkWidth;
      const y = top + (point.y / sourceHeight) * chunkHeight;
      const lesson = lessons[lessonIndex];
      if (lesson) {
        stops.push({ lesson, x, y });
        lessonIndex += 1;
      } else {
        emptySlots.push({ key: `${order}-${slotIndex}`, x, y });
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
  };
}
