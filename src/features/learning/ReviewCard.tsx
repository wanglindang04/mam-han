import { useLearner } from "./learner-context";
import type { ReviewQueue } from "./types";

export function ReviewCard({ card }: { card: ReviewQueue["items"][number] }) {
  const { learner: { preferences }, copy } = useLearner();
  return (
    <details className="academy-panel academy-review-card">
      <summary>
        <span lang={card.glyphScript}>{card.glyph}</span>
        {card.alternateGlyph && <span className="academy-alternate-glyph" lang="zh-Hant">{card.alternateGlyph}</span>}
        <span>{card.skill === "pinyin" ? copy.pinyin : copy.meaning}</span>
        {preferences.pinyinMode === "always" && <span className="academy-review-pinyin" lang="zh-Latn">{card.pinyin}</span>}
      </summary>
      <p>
        {preferences.pinyinMode === "onTap" && <><span lang="zh-Latn">{card.pinyin}</span> · </>}
        <span lang={preferences.supportLocale}>{card.meaning}</span>
      </p>
    </details>
  );
}
