import { PaintedIcon } from "@/components/art/PaintedIcon";
import type { Vocabulary } from "@/data/vocabulary";
import { Icon } from "../ui/Icon";
export function VocabularyCard({
  word,
  revealed,
  onReveal,
  showPinyin = true,
}: {
  word: Vocabulary;
  revealed: boolean;
  onReveal: () => void;
  showPinyin?: boolean;
}) {
  return (
    <button
      className={`vocabulary-card ${revealed ? "is-revealed" : ""}`}
      onClick={onReveal}
      aria-label={revealed ? "Ẩn nghĩa của từ" : "Lật thẻ để xem nghĩa"}
      aria-pressed={revealed}
    >
      <span className="vocabulary-top">
        <span>HSK {word.level} · TỪ VỰNG</span>
        <PaintedIcon name="review" size={22} />
      </span>
      <span className="vocabulary-hanzi" lang="zh-CN">
        {word.hanzi}
      </span>
      <span className="vocabulary-pinyin" lang="zh-Latn">
        {showPinyin ? word.pinyin : "· · ·"}
      </span>
      <span className="vocabulary-meaning" aria-live="polite">
        {revealed ? (
          word.meaning
        ) : (
          <>
            <Icon name="refresh" size={15} />
            Chạm để khám phá nghĩa
          </>
        )}
      </span>
      <span className="vocabulary-example" lang="zh-CN">
        {word.example}
      </span>
      {revealed && (
        <span className="vocabulary-translation">{word.translation}</span>
      )}
    </button>
  );
}
