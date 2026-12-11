// Hàng phím dấu thanh dưới ô pinyin: gõ "xue" thì hiện xuē xué xuě xuè để bấm chọn, kèm phím ü.
import type { RefObject } from "react";
import { learnerCopy } from "@/features/learning/learner-copy";
import type { LearnerPreferences } from "@/features/learning/learner-settings";
import { insertUmlaut, setTrailingTone, toneVariants } from "./pinyin";

/** Dấu mẫu khi chưa có âm tiết để gắn thanh. */
const toneSamples = ["ā", "á", "ǎ", "à"];

export function PinyinKeys({ value, disabled, onChange, locale, inputRef }: {
  value: string;
  disabled: boolean;
  onChange: (value: string) => void;
  locale: LearnerPreferences["uiLocale"];
  inputRef: RefObject<HTMLInputElement | null>;
}) {
  const copy = learnerCopy(locale);
  const variants = toneVariants(value);

  function apply(next: string) {
    onChange(next);
    inputRef.current?.focus();
  }

  return (
    <div className="pinyin-keys" role="group" aria-label={copy.toneKeys}>
      {[1, 2, 3, 4].map((tone) => {
        const variant = variants[tone - 1];
        return (
          <button
            key={tone}
            type="button"
            className="pinyin-keys__key"
            lang="zh-Latn"
            disabled={disabled || !variant}
            aria-pressed={variant ? variant.active : undefined}
            aria-label={variant ? `${copy.toneKey(tone)}: ${variant.text}` : copy.toneKey(tone)}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => apply(setTrailingTone(value, tone))}
          >
            {variant?.text ?? toneSamples[tone - 1]}
          </button>
        );
      })}
      <button
        type="button"
        className="pinyin-keys__key pinyin-keys__key--letter"
        lang="zh-Latn"
        disabled={disabled}
        aria-label={copy.insertUmlaut}
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => apply(insertUmlaut(value))}
      >
        ü
      </button>
    </div>
  );
}
