// Gợi ý chữ Hán cho chuỗi pinyin đang gõ.
// Nguồn: bảng chữ thông dụng (Unihan kHanyuPinlu, nạp khi cần) + từ vựng của khóa học từ API.
import { api } from "@/features/learning/api";
import type { LearnerPreferences } from "@/features/learning/learner-settings";
import { segmentPinyin, stripTone, type PinyinSegment } from "./pinyin";

// #region Kiểu dữ liệu
/** [chữ, thanh (5 = thanh nhẹ), tần suất, "s" giản thể | "t" phồn thể | "" dùng chung] */
type ReadingEntry = [string, number, number, string];
export type Readings = Record<string, ReadingEntry[]>;

export type LexiconWord = { hanzi: string; pinyin: string };

export type HanziCandidate = {
  text: string;
  /** Số ký tự pinyin ở đầu bộ đệm mà gợi ý này thay thế. */
  consumed: number;
};

type ScriptPreference = LearnerPreferences["scriptPreference"];
// #endregion

// #region Nạp dữ liệu (một lần)
let readingsPromise: Promise<Readings> | undefined;
let lexiconPromise: Promise<IndexedWord[]> | undefined;

export type IndexedWord = LexiconWord & { key: string };

export function loadReadings() {
  readingsPromise ??= import("./hanzi-readings.json").then((module) => module.readings as unknown as Readings);
  return readingsPromise;
}

/** Từ vựng của khóa học; lỗi mạng thì bộ gõ vẫn chạy với bảng chữ đơn. */
export function loadLexicon() {
  lexiconPromise ??= api<{ items: LexiconWord[] }>("/learning/input-lexicon")
    .then(({ items }) => items.map((item) => ({ ...item, key: wordKey(item.pinyin) })))
    .catch(() => {
      lexiconPromise = undefined;
      return [];
    });
  return lexiconPromise;
}

function wordKey(pinyin: string) {
  return segmentPinyin(stripTone(pinyin).plain.replace(/\s+/g, "")).segments.map((segment) => segment.plain).join(" ");
}
// #endregion

// #region Tra gợi ý
function allowsScript(script: string, preference: ScriptPreference) {
  if (preference === "traditional") return script !== "s";
  if (preference === "simplified") return script !== "t";
  return true;
}

function wordCandidates(segments: PinyinSegment[], lexicon: IndexedWord[]) {
  const results: HanziCandidate[] = [];
  // Thử cụm dài nhất trước: "nihao" → 你好 rồi mới tới 你.
  for (let count = segments.length; count >= 2; count -= 1) {
    const key = segments.slice(0, count).map((segment) => segment.plain).join(" ");
    const consumed = segments.slice(0, count).reduce((total, segment) => total + segment.length, 0);
    for (const word of lexicon) {
      if (word.key === key) results.push({ text: word.hanzi, consumed });
    }
  }
  return results;
}

function charCandidates(segment: PinyinSegment, readings: Readings, preference: ScriptPreference) {
  const entries = readings[segment.plain] ?? [];
  return entries
    .filter(([, tone]) => !segment.tone || segment.tone === tone)
    .filter(([, , , script]) => allowsScript(script, preference))
    .map(([text]) => ({ text, consumed: segment.length }));
}

/** Danh sách gợi ý cho bộ đệm pinyin, từ trong khóa học đứng trước, rồi tới chữ đơn theo tần suất. */
export function findCandidates(
  buffer: string,
  readings: Readings,
  lexicon: IndexedWord[],
  preference: ScriptPreference,
) {
  const { segments } = segmentPinyin(buffer.toLowerCase());
  if (!segments.length) return [];
  const all = [...wordCandidates(segments, lexicon), ...charCandidates(segments[0], readings, preference)];
  const seen = new Set<string>();
  return all.filter((candidate) => {
    if (seen.has(candidate.text)) return false;
    seen.add(candidate.text);
    return true;
  });
}
// #endregion
