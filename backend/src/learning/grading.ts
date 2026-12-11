import { UnprocessableEntityException } from "@nestjs/common";
import { createHash } from "node:crypto";

export interface Option { id: string; text: string }
export interface ExerciseRow {
  id: string;
  type: "singleChoice" | "pinyin" | "hanzi";
  schemaVersion: number;
  prompt: string;
  cue: string;
  options: Option[] | null;
}

export interface GradableExercise extends ExerciseRow {
  expected: string;
}

const toneMarks = ["", "\u0304", "\u0301", "\u030c", "\u0300", ""];

export function normalizePinyin(value: string) {
  return value.toLowerCase().normalize("NFC").replace(/u:|v/g, "ü")
    .replace(/([a-zü]+)([0-5])/g, (original, syllable: string, tone: string) => {
      const vowels = [...syllable.matchAll(/[aeiouü]/g)];
      const position = syllable.includes("a") ? syllable.indexOf("a")
        : syllable.includes("e") ? syllable.indexOf("e")
        : syllable.includes("ou") ? syllable.indexOf("ou")
        : vowels.at(-1)?.index;
      if (position === undefined) return original;
      return syllable.slice(0, position + 1) + toneMarks[Number(tone)] + syllable.slice(position + 1);
    })
    .replace(/[\s'’]+/g, "").normalize("NFC");
}

// Hanzi answers ignore whitespace and ASCII/full-width punctuation at either end; everything else must match exactly.
const edgePunctuation = /^[\p{P}\p{S}]+|[\p{P}\p{S}]+$/gu;

export function normalizeHanzi(value: string) {
  return value.normalize("NFC").replace(/\s+/g, "").replace(edgePunctuation, "");
}

export function grade(exercise: GradableExercise, value: string) {
  if (exercise.schemaVersion === 1 && exercise.type === "pinyin") {
    return normalizePinyin(value) === normalizePinyin(exercise.expected);
  }
  if (exercise.schemaVersion === 1 && exercise.type === "hanzi") {
    return normalizeHanzi(value) === normalizeHanzi(exercise.expected);
  }
  if (exercise.schemaVersion === 1 && exercise.type === "singleChoice") {
    if (!exercise.options?.some((option) => option.id === value)) {
      throw new UnprocessableEntityException({ code: "UNKNOWN_OPTION", message: "Choose one of the available options." });
    }
    return value === exercise.expected;
  }
  throw new UnprocessableEntityException({ code: "UNSUPPORTED_EXERCISE", message: "This exercise version is unavailable." });
}

export function shuffleOptions(options: Option[] | null, seed: string, exerciseId: string) {
  return (options ?? []).map((option) => ({
    option,
    order: createHash("sha256").update(`${seed}:${exerciseId}:${option.id}`).digest("hex"),
  })).sort((left, right) => left.order.localeCompare(right.order)).map(({ option }) => option);
}

export function scoreAttempt(correct: number, required: number, passPercent: number) {
  const score = Math.floor(100 * correct / required);
  const passed = correct * 100 >= passPercent * required;
  return { score, passed, firstPassXp: score >= 95 ? 40 : 30 };
}
