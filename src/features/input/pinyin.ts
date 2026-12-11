// Xử lý pinyin khi gõ: tách âm tiết, đặt dấu thanh, gợi ý bốn thanh cho âm tiết đang gõ.
// Quy ước nội bộ: "ü" viết là "v" (như các bộ gõ phổ biến), thanh 5 là thanh nhẹ.
import syllableList from "./pinyin-syllables.json";

// #region Bảng âm tiết
/** Âm tiết hợp lệ nhưng không có trong bảng tần suất Unihan. */
const extraSyllables = ["en", "eng", "lo", "nve", "shei"];

const syllables = new Set<string>([...syllableList, ...extraSyllables]);
const longestSyllable = 6;

export function isSyllable(plain: string) {
  return syllables.has(plain);
}
// #endregion

// #region Dấu thanh
const toneMarks: Record<string, string[]> = {
  a: ["ā", "á", "ǎ", "à"],
  e: ["ē", "é", "ě", "è"],
  i: ["ī", "í", "ǐ", "ì"],
  o: ["ō", "ó", "ǒ", "ò"],
  u: ["ū", "ú", "ǔ", "ù"],
  ü: ["ǖ", "ǘ", "ǚ", "ǜ"],
};

const markedVowels = new Map<string, { vowel: string; tone: number }>();
for (const [vowel, marks] of Object.entries(toneMarks)) {
  marks.forEach((mark, index) => markedVowels.set(mark, { vowel, tone: index + 1 }));
}

/** Bỏ dấu thanh, chữ thường, ü → v. Trả về cả thanh tìm thấy (nếu có). */
export function stripTone(text: string) {
  let plain = "";
  let tone: number | undefined;
  for (const char of text.toLowerCase().normalize("NFC")) {
    const marked = markedVowels.get(char);
    if (marked) {
      plain += marked.vowel;
      tone = marked.tone;
    } else {
      plain += char;
    }
  }
  return { plain: plain.replace(/ü/g, "v"), tone };
}

/**
 * Đặt dấu thanh cho một âm tiết không dấu (dạng "v" hoặc "ü").
 * Quy tắc: a, e luôn nhận dấu; "ou" dấu ở o; còn lại dấu ở nguyên âm cuối.
 */
export function applyTone(plain: string, tone: number) {
  const syllable = plain.replace(/v/g, "ü");
  if (tone < 1 || tone > 4) return syllable;
  const position = syllable.includes("a") ? syllable.indexOf("a")
    : syllable.includes("e") ? syllable.indexOf("e")
    : syllable.includes("ou") ? syllable.indexOf("o")
    : Math.max(...["i", "o", "u", "ü"].map((vowel) => syllable.lastIndexOf(vowel)));
  if (position < 0) return syllable;
  const vowel = syllable[position];
  return syllable.slice(0, position) + toneMarks[vowel][tone - 1] + syllable.slice(position + 1);
}
// #endregion

// #region Tách âm tiết
export type PinyinSegment = {
  /** Âm tiết không dấu, ü viết là v. */
  plain: string;
  /** Thanh người học gõ (dấu hoặc số), nếu có. */
  tone?: number;
  /** Số ký tự của đoạn này trong chuỗi gốc (kể cả số thanh, dấu '). */
  length: number;
};

/**
 * Tách chuỗi Latin thành âm tiết theo kiểu khớp dài nhất từ trái sang.
 * Phần không tách được (ví dụ chữ cái đầu của âm tiết chưa gõ xong) nằm ở `rest`.
 */
export function segmentPinyin(text: string) {
  const segments: PinyinSegment[] = [];
  let index = 0;
  while (index < text.length) {
    if (text[index] === "'" || text[index] === " ") {
      index += 1;
      if (segments.length) segments[segments.length - 1].length += 1;
      continue;
    }
    const match = longestSyllableAt(text, index);
    if (!match) break;
    segments.push(match);
    index += match.length;
  }
  return { segments, rest: text.slice(index) };
}

function longestSyllableAt(text: string, start: number): PinyinSegment | undefined {
  for (let size = Math.min(longestSyllable, text.length - start); size > 0; size -= 1) {
    const { plain, tone } = stripTone(text.slice(start, start + size));
    if (!isSyllable(plain)) continue;
    const toneDigit = /[1-5]/.exec(text[start + size] ?? "");
    if (toneDigit) return { plain, tone: Number(toneDigit[0]), length: size + 1 };
    return { plain, tone, length: size };
  }
  return undefined;
}
// #endregion

// #region Hỗ trợ ô gõ pinyin
const trailingLatin = /[a-zA-ZüÜvāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]+$/;

/** Âm tiết cuối chuỗi người học đang gõ, kèm vị trí để thay thế. */
export function trailingSyllable(text: string) {
  const match = trailingLatin.exec(text);
  if (!match) return undefined;
  const { plain, tone } = stripTone(match[0]);
  if (!isSyllable(plain)) return undefined;
  return { start: match.index, plain, tone };
}

/** Bốn cách đọc của âm tiết cuối, để chọn nhanh. */
export function toneVariants(text: string) {
  const syllable = trailingSyllable(text);
  if (!syllable) return [];
  return [1, 2, 3, 4].map((tone) => ({ tone, text: applyTone(syllable.plain, tone), active: syllable.tone === tone }));
}

/** Đặt (hoặc đổi) thanh cho âm tiết cuối chuỗi. */
export function setTrailingTone(text: string, tone: number) {
  const syllable = trailingSyllable(text);
  if (!syllable) return text;
  return text.slice(0, syllable.start) + applyTone(syllable.plain, tone);
}

/** Số thanh ngay sau một âm tiết ("ni3 hao3") được đổi thành dấu ("nǐ hǎo"). */
export function convertToneDigits(text: string) {
  return text.replace(/([a-zA-ZüÜvāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]+)([1-4])/g, (original, run: string, tone: string) =>
    trailingSyllable(run) ? setTrailingTone(run, Number(tone)) : original);
}

/** Đổi v cuối chuỗi thành ü, hoặc thêm ü nếu không có. */
export function insertUmlaut(text: string) {
  if (/v$/i.test(text)) return `${text.slice(0, -1)}ü`;
  return `${text}ü`;
}
// #endregion
