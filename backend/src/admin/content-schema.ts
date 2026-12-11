import { z } from "zod";
export const contentKinds = [
  "character",
  "vocabulary",
  "grammar",
  "sentence",
  "exercise",
  "lesson",
  "curriculum",
] as const;
export const states = [
  "draft",
  "in_review",
  "changes_requested",
  "approved",
  "scheduled",
  "published",
  "retired",
] as const;
const text = z.string().trim().min(1).max(2000);
const source = {
  source: text,
  license: text,
  mediaIds: z.array(z.uuid()).max(10).default([]),
};
/** Ghép nối: số mục trái = phải (2–5), đáp án ghép mỗi mục đúng một lần. */
function validMatch(options: { id: string }[], expected: string, skill: string) {
  const left = options.filter((option) => option.id.startsWith("L")).map((option) => option.id);
  const right = options.filter((option) => option.id.startsWith("R")).map((option) => option.id);
  const pairs = expected.split(",").map((pair) => pair.split("="));
  return (skill === "recognition" || skill === "pinyin")
    && left.length >= 2 && left.length <= 5 && left.length === right.length
    && left.length + right.length === options.length
    && new Set(options.map((option) => option.id)).size === options.length
    && pairs.length === left.length
    && new Set(pairs.map(([id]) => id)).size === left.length
    && new Set(pairs.map(([, id]) => id)).size === left.length
    && pairs.every((pair) => pair.length === 2 && left.includes(pair[0]) && right.includes(pair[1]));
}

const option = z.object({ id: z.string().min(1).max(50), text: text }).strict();
export const exerciseSchema = z
  .object({
    type: z.enum(["singleChoice", "pinyin", "hanzi", "match"]),
    prompt: text,
    cue: text,
    options: z.array(option).max(10).default([]),
    expected: z.string().min(1).max(200),
    feedback: text,
    reviewTargetId: z.string().min(1).max(150),
    skill: z.enum(["recognition", "pinyin", "hanziInput"]),
    stage: z.string().trim().max(40).optional(),
  })
  .strict()
  .superRefine((value, context) => {
    if (
      value.type === "singleChoice" &&
      (value.options.length < 2 ||
        !value.options.some((option) => option.id === value.expected) ||
        new Set(value.options.map((option) => option.id)).size !==
          value.options.length)
    )
      context.addIssue({
        code: "custom",
        message:
          "Choice questions need distinct options and a valid expected option.",
      });
    if (value.type === "pinyin" && value.skill !== "pinyin")
      context.addIssue({
        code: "custom",
        message: "Pinyin questions must target the pinyin skill.",
      });
    if (value.type === "match" && !validMatch(value.options, value.expected, value.skill))
      context.addIssue({
        code: "custom",
        message:
          "Match questions need 2–5 left (L…) and right (R…) options, every left paired once in expected (L1=R2,…), and the recognition or pinyin skill.",
      });
    if (value.type === "hanzi" && (value.skill !== "hanziInput" || value.options.length > 0))
      context.addIssue({
        code: "custom",
        message: "Hanzi questions must target the hanziInput skill and have no options.",
      });
  });
const dictionary = z
  .object({
    glyph: z.string().trim().min(1).max(50),
    traditional: z.string().max(50).default(""),
    pinyin: text,
    meaningVi: text,
    meaningEn: text,
    ...source,
  })
  .strict();
export const bodySchemas = {
  character: dictionary
    .extend({
      radical: z.string().max(20).default(""),
      strokeSource: z.string().max(500).default(""),
    })
    .strict(),
  vocabulary: dictionary,
  grammar: z
    .object({
      pattern: text,
      explanationVi: text,
      explanationEn: text,
      examples: z.array(text).min(1).max(15),
      ...source,
    })
    .strict(),
  sentence: z
    .object({
      chinese: text,
      pinyin: text,
      translationVi: text,
      translationEn: text,
      ...source,
    })
    .strict(),
  exercise: exerciseSchema.safeExtend(source),
  lesson: z
    .object({
      position: z.number().int().min(1).max(32767),
      prerequisiteId: z.string().max(100).nullable(),
      passPercent: z.number().int().min(1).max(100),
      exercises: z.array(exerciseSchema).min(1).max(30),
      ...source,
    })
    .strict(),
  curriculum: z
    .object({
      course: text,
      region: text,
      chapters: z
        .array(
          z
            .object({
              title: text,
              lessonIds: z.array(z.string().min(1).max(100)).min(1).max(50),
            })
            .strict(),
        )
        .min(1)
        .max(20),
      ...source,
    })
    .strict(),
};
export const contentInput = z
  .object({
    kind: z.enum(contentKinds),
    slug: z.string().regex(/^[a-z0-9][a-z0-9-]{0,79}$/),
    title: z.string().trim().min(2).max(150),
    summary: z.string().trim().max(1000).default(""),
    body: z.unknown(),
  })
  .strict();
export function validateContent(input: unknown) {
  const meta = contentInput.parse(input);
  const body = bodySchemas[meta.kind].parse(meta.body);
  return { ...meta, body };
}
export type ContentInput = ReturnType<typeof validateContent>;
