import type { CSSProperties } from "react";
import { journeyCopy } from "./journey-copy";
import { useLearner } from "./learner-context";
import type { ReviewQueue } from "./types";

/** Kỹ năng của thẻ → nhãn và màu; kỹ năng lạ hiển thị như thẻ nghĩa. */
const reviewSkills: Record<string, { label: "pinyin" | "meaning" | "hanzi"; color: string }> = {
  pinyin: { label: "pinyin", color: "var(--color-sea)" },
  meaning: { label: "meaning", color: "var(--color-plum)" },
  hanziInput: { label: "hanzi", color: "var(--color-coral)" },
};

// Thẻ ôn kiểu flashcard: mặt trước là chữ Hán lớn, mở thẻ để xem pinyin và nghĩa.
export function ReviewCard({ card }: { card: ReviewQueue["items"][number] }) {
  const { learner: { preferences }, copy, locale } = useLearner();
  const journey = journeyCopy(locale);
  const skill = reviewSkills[card.skill] ?? reviewSkills.meaning;
  return (
    <details className="academy-panel academy-review-card" style={{ "--card-color": skill.color } as CSSProperties}>
      <summary>
        <span className="review-skill">{copy[skill.label]}</span>
        <span className="review-glyph" lang={card.glyphScript}>{card.glyph}</span>
        {card.alternateGlyph && <span className="academy-alternate-glyph" lang="zh-Hant">{card.alternateGlyph}</span>}
        {preferences.pinyinMode === "always" && <span className="academy-review-pinyin" lang="zh-Latn">{card.pinyin}</span>}
        <span className="review-flip-hint" aria-hidden="true">{journey.flipHint}</span>
      </summary>
      <p className="review-answer">
        {preferences.pinyinMode === "onTap" && <><span className="review-answer__pinyin" lang="zh-Latn">{card.pinyin}</span></>}
        <span lang={preferences.supportLocale}>{card.meaning}</span>
      </p>
    </details>
  );
}
