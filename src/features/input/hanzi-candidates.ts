// Gợi ý chữ Hán cho chuỗi pinyin đang gõ.
// Nguồn: chữ đơn Unihan kHanyuPinlu; từ ghép CC-CEDICT (CC BY-SA 4.0) xếp theo tần suất jieba; từ vựng khóa học từ API.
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
let dictionaryPromise: Promise<DictionaryWord[]> | undefined;

export type IndexedWord = LexiconWord & { key: string };

/** Một từ ghép để tra: âm tiết không dấu, chữ giản/phồn, thứ hạng (nhỏ = thông dụng), có trong khóa học không. */
export type DictionaryWord = { syllables: string[]; text: string; traditional: string; rank: number; course: boolean };

export function loadReadings() {
  readingsPromise ??= import("./hanzi-readings.json").then((module) => module.readings as unknown as Readings);
  return readingsPromise;
}

/** Từ ghép thông dụng (CC-CEDICT + tần suất jieba), mỗi dòng "pinyin|giản|phồn|h (từ HSK 1)", xếp theo độ thông dụng. */
export function loadDictionary() {
  dictionaryPromise ??= import("./hanzi-words.json").then(({ words }) => words.split("\n").map((line, rank) => {
    const [key, text, traditional, hsk] = line.split("|");
    return { syllables: key.split(" "), text, traditional, rank, course: hsk === "h" };
  }));
  return dictionaryPromise;
}

/** Từ vựng của khóa học; lỗi mạng thì bộ gõ vẫn chạy với từ điển chung. */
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

// #region Chỉ mục từ ghép
export type WordIndex = {
  /** Từ nhóm theo chữ cái đầu, để quét khi gõ tắt/gõ dở. */
  byLetter: Map<string, DictionaryWord[]>;
  /** Từ ưu tiên nhất cho mỗi chuỗi âm tiết đủ ("xue sheng" → 学生), để ghép câu. */
  byKey: Map<string, DictionaryWord>;
};

/** Gộp từ của khóa học (đứng trước) với từ điển chung. */
export function buildWordIndex(dictionary: DictionaryWord[], lexicon: IndexedWord[]): WordIndex {
  // Từ khóa học dùng thứ hạng tần suất của từ điển (nếu có) để so được với nhau.
  const dictionaryRank = new Map(dictionary.map((word) => [word.text, word.rank]));
  const course = lexicon
    .filter((word) => [...word.hanzi].length > 1 && word.key)
    .map((word) => ({
      syllables: word.key.split(" "),
      text: word.hanzi,
      traditional: "",
      rank: dictionaryRank.get(word.hanzi) ?? dictionary.length,
      course: true,
    }));
  const index: WordIndex = { byLetter: new Map(), byKey: new Map() };
  for (const word of [...course, ...dictionary]) {
    const letter = word.syllables[0][0];
    if (!index.byLetter.has(letter)) index.byLetter.set(letter, []);
    index.byLetter.get(letter)!.push(word);
    const key = word.syllables.join(" ");
    if (!index.byKey.has(key)) index.byKey.set(key, word);
  }
  return index;
}
// #endregion

// #region So khớp: âm tiết đủ, gõ tắt (chữ đầu), gõ dở (âm tiết cuối chưa xong)
type WordMatch = { consumed: number; abbreviated: boolean };

/**
 * Khớp các âm tiết của từ với đầu bộ đệm: mỗi âm tiết ứng với một đoạn là phần đầu của nó
 * ("xuesheng", "xuesh", "xs" đều khớp xue|sheng). Bỏ qua dấu ' và số thanh. Thử đoạn dài trước.
 */
function matchWord(buffer: string, syllables: string[], position = 0, index = 0, abbreviated = false): WordMatch | null {
  while (buffer[position] === "'" || buffer[position] === " ") position += 1;
  if (index === syllables.length) return { consumed: position, abbreviated };
  const syllable = syllables[index];
  for (let size = syllable.length; size > 0; size -= 1) {
    if (!buffer.startsWith(syllable.slice(0, size), position)) continue;
    let next = position + size;
    if (/[1-5]/.test(buffer[next] ?? "")) next += 1;
    const rest = matchWord(buffer, syllables, next, index + 1, abbreviated || size < syllable.length);
    if (rest) return rest;
  }
  return null;
}
// #endregion

// #region Tra gợi ý
function allowsScript(script: string, preference: ScriptPreference) {
  if (preference === "traditional") return script !== "s";
  if (preference === "simplified") return script !== "t";
  return true;
}

const shownText = (word: DictionaryWord, preference: ScriptPreference) =>
  preference === "traditional" && word.traditional ? word.traditional : word.text;

/** Từ trong khóa học trước, rồi từ thông dụng hơn. */
const byPriority = (left: { word: DictionaryWord }, right: { word: DictionaryWord }) =>
  Number(right.word.course) - Number(left.word.course) || left.word.rank - right.word.rank;

function charCandidates(segment: PinyinSegment, readings: Readings, preference: ScriptPreference) {
  const entries = readings[segment.plain] ?? [];
  return entries
    .filter(([, tone]) => !segment.tone || segment.tone === tone)
    .filter(([, , , script]) => allowsScript(script, preference))
    .map(([text]) => ({ text, consumed: segment.length }));
}

/** Chưa gõ đủ âm tiết nào ("zh", "sh"): chữ đơn thông dụng có âm bắt đầu như vậy. */
function prefixCharCandidates(prefix: string, readings: Readings, preference: ScriptPreference) {
  return Object.entries(readings)
    .filter(([syllable]) => syllable.startsWith(prefix))
    .flatMap(([, entries]) => entries)
    .filter(([, , , script]) => allowsScript(script, preference))
    .sort((left, right) => right[2] - left[2])
    .slice(0, 40)
    .map(([text]) => ({ text, consumed: prefix.length }));
}

// Ước lượng xác suất để chọn cách tách câu: chữ đơn theo tần suất Hanyu Pinlu (tổng ≈ 1,7 triệu),
// từ ghép theo luật Zipf trên thứ hạng; từ của khóa học coi như rất thông dụng.
const charTotal = 1_700_000;
const wordCost = (word: DictionaryWord) => -Math.log(word.course ? 0.01 : 0.1 / (word.rank + 1));
const charCost = (frequency: number) => -Math.log(Math.max(frequency, 1) / charTotal);

/**
 * Ghép cả câu khi gõ liền nhiều âm tiết ("woshixuesheng" → 我是学生): chọn cách tách thành từ
 * (tối đa 4 âm tiết) hoặc chữ đơn có tổng xác suất cao nhất.
 */
function phraseCandidate(segments: PinyinSegment[], readings: Readings, words: WordIndex, preference: ScriptPreference) {
  const best: { cost: number; text: string }[] = [{ cost: 0, text: "" }];
  for (let end = 1; end <= segments.length; end += 1) {
    best[end] = { cost: Infinity, text: "" };
    for (let size = 1; size <= Math.min(4, end); size += 1) {
      const before = best[end - size];
      if (before.cost === Infinity) continue;
      const option = size === 1 ? bestChar(segments[end - 1], readings, preference) : bestWord(segments.slice(end - size, end), words, preference);
      if (option && before.cost + option.cost < best[end].cost) {
        best[end] = { cost: before.cost + option.cost, text: before.text + option.text };
      }
    }
  }
  const result = best[segments.length];
  return result.cost === Infinity ? null : result.text;
}

function bestChar(segment: PinyinSegment, readings: Readings, preference: ScriptPreference) {
  const entry = (readings[segment.plain] ?? [])
    .find(([, tone, , script]) => (!segment.tone || segment.tone === tone) && allowsScript(script, preference));
  return entry ? { text: entry[0], cost: charCost(entry[2]) } : null;
}

function bestWord(segments: PinyinSegment[], words: WordIndex, preference: ScriptPreference) {
  const word = words.byKey.get(segments.map((segment) => segment.plain).join(" "));
  return word ? { text: shownText(word, preference), cost: wordCost(word) } : null;
}

/** Chỉ mới gõ phụ âm đầu ("zh", "x"): ưu tiên chữ đơn. */
const onlyInitial = /^(zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])$/;

/**
 * Gợi ý cho bộ đệm pinyin, theo thứ tự:
 * 1. từ khớp đủ âm tiết và phủ hết bộ đệm ("xuesheng" → 学生), rồi câu ghép ("woaini" → 我爱你);
 * 2. từ gõ tắt/gõ dở phủ hết bộ đệm ("xs", "xuesh" → 学生);
 * 3. từ khớp đủ âm tiết ở đầu bộ đệm, dài trước ("xueshengmen" → 学生);
 * 4. chữ đơn của âm tiết đầu.
 * Riêng khi bộ đệm là một âm tiết trọn ("xian") hoặc chỉ phụ âm đầu ("zh"), chữ đơn đứng trước từ ghép.
 */
export function findCandidates(buffer: string, readings: Readings, words: WordIndex, preference: ScriptPreference) {
  const text = buffer.toLowerCase();
  const { segments, rest } = segmentPinyin(text);
  const exactKeys = new Map<string, number>();
  for (let count = segments.length; count >= 2; count -= 1) {
    const key = segments.slice(0, count).map((segment) => segment.plain).join(" ");
    exactKeys.set(key, segments.slice(0, count).reduce((total, segment) => total + segment.length, 0));
  }

  const whole: { word: DictionaryWord; exact: boolean }[] = [];
  const prefix: { word: DictionaryWord; consumed: number }[] = [];
  for (const word of words.byLetter.get(text[0]) ?? []) {
    const exactConsumed = exactKeys.get(word.syllables.join(" "));
    if (exactConsumed === text.length) whole.push({ word, exact: true });
    else if (exactConsumed) prefix.push({ word, consumed: exactConsumed });
    else {
      // Gõ tắt chỉ khi bộ đệm chưa phải một âm tiết trọn ("ma" là 吗/妈, không phải 马鞍).
      const match = matchWord(text, word.syllables);
      const allowed = match && (!match.abbreviated || rest || segments.length >= 2);
      if (allowed && match.consumed === text.length) whole.push({ word, exact: false });
    }
  }

  const exactWhole = whole.filter((item) => item.exact).sort(byPriority);
  const looseWhole = whole.filter((item) => !item.exact).sort(byPriority).slice(0, 30);
  const longestPrefix = prefix.sort((left, right) => right.consumed - left.consumed || byPriority(left, right));
  const initialOnly = onlyInitial.test(text);
  const singles = segments.length && !initialOnly
    ? charCandidates(segments[0], readings, preference)
    : prefixCharCandidates(text, readings, preference);
  const phrase = segments.length >= 2 && !rest ? phraseCandidate(segments, readings, words, preference) : null;

  const wholeWords = [
    ...exactWhole.map(({ word }) => ({ text: shownText(word, preference), consumed: text.length })),
    ...(phrase ? [{ text: phrase, consumed: text.length }] : []),
    ...looseWhole.map(({ word }) => ({ text: shownText(word, preference), consumed: text.length })),
  ];
  const prefixWords = longestPrefix.map(({ word, consumed }) => ({ text: shownText(word, preference), consumed }));
  const singleFirst = initialOnly || (segments.length === 1 && !rest);
  const all = singleFirst ? [...singles, ...wholeWords, ...prefixWords] : [...wholeWords, ...prefixWords, ...singles];
  const seen = new Set<string>();
  return all.filter((candidate) => {
    if (seen.has(candidate.text)) return false;
    seen.add(candidate.text);
    return true;
  });
}
// #endregion
