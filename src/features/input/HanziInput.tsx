// Ô gõ chữ Hán bằng pinyin: gõ "nihao" → hiện 你好, 你, 尼… → chọn bằng số, phím cách, mũi tên hoặc chạm.
import { useEffect, useId, useMemo, useState, type KeyboardEvent } from "react";
import { FormInput } from "@/components/ui/FormInput";
import { learnerCopy } from "@/features/learning/learner-copy";
import type { LearnerPreferences } from "@/features/learning/learner-settings";
import {
  buildWordIndex, findCandidates, loadDictionary, loadLexicon, loadReadings,
  type DictionaryWord, type HanziCandidate, type IndexedWord, type Readings,
} from "./hanzi-candidates";

const pageSize = 8;
/** Phần pinyin đang gõ dở ở cuối ô. */
const pendingPinyin = /[a-zA-Z][a-zA-Z']*$/;

type HanziInputProps = {
  value: string;
  disabled: boolean;
  onChange: (value: string) => void;
  locale: LearnerPreferences["uiLocale"];
  script: LearnerPreferences["scriptPreference"];
  outcome?: "correct" | "incorrect";
};

// #region Dữ liệu gợi ý
function useHanziData() {
  const [readings, setReadings] = useState<Readings | null>(null);
  const [dictionary, setDictionary] = useState<DictionaryWord[]>([]);
  const [lexicon, setLexicon] = useState<IndexedWord[]>([]);
  useEffect(() => {
    let active = true;
    loadReadings().then((data) => active && setReadings(data));
    loadDictionary().then((data) => active && setDictionary(data));
    loadLexicon().then((data) => active && setLexicon(data));
    return () => {
      active = false;
    };
  }, []);
  const words = useMemo(() => buildWordIndex(dictionary, lexicon), [dictionary, lexicon]);
  return { readings, words };
}
// #endregion

export function HanziInput({ value, disabled, onChange, locale, script, outcome }: HanziInputProps) {
  const copy = learnerCopy(locale);
  const listId = useId();
  const { readings, words } = useHanziData();
  const [page, setPage] = useState(0);
  const [highlight, setHighlight] = useState(0);

  const buffer = disabled ? "" : pendingPinyin.exec(value)?.[0] ?? "";
  const bufferStart = value.length - buffer.length;
  const candidates = useMemo(
    () => (buffer && readings ? findCandidates(buffer, readings, words, script) : []),
    [buffer, readings, words, script],
  );
  const pageCount = Math.ceil(candidates.length / pageSize);
  const visible = candidates.slice(page * pageSize, page * pageSize + pageSize);
  const open = buffer.length > 0;

  // #region Chọn và điều hướng
  function changeText(next: string) {
    setPage(0);
    setHighlight(0);
    onChange(next);
  }

  function choose(candidate: HanziCandidate) {
    changeText(value.slice(0, bufferStart) + candidate.text + buffer.slice(candidate.consumed));
  }

  function turnPage(step: number) {
    const next = page + step;
    if (next < 0 || next >= pageCount) return;
    setPage(next);
    setHighlight(0);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    // Bộ gõ của hệ điều hành đang soạn chữ: để nó xử lý.
    if (event.nativeEvent.isComposing || event.keyCode === 229) {
      if (event.key === "Enter") event.preventDefault();
      return;
    }
    if (!open) return;
    const digit = /^[1-9]$/.test(event.key) ? Number(event.key) - 1 : -1;
    const actions: Record<string, () => void> = {
      " ": () => visible[highlight] && choose(visible[highlight]),
      Enter: () => visible[highlight] && choose(visible[highlight]),
      ArrowDown: () => setHighlight((highlight + 1) % Math.max(visible.length, 1)),
      ArrowUp: () => setHighlight((highlight - 1 + visible.length) % Math.max(visible.length, 1)),
      PageDown: () => turnPage(1),
      "=": () => turnPage(1),
      PageUp: () => turnPage(-1),
      "-": () => turnPage(-1),
      Escape: () => changeText(value.slice(0, bufferStart)),
    };
    if (digit >= 0 && visible[digit]) {
      event.preventDefault();
      choose(visible[digit]);
    } else if (actions[event.key] && (visible.length || event.key === "Escape")) {
      event.preventDefault();
      actions[event.key]();
    }
  }
  // #endregion

  const optionId = (index: number) => `${listId}-${index}`;
  return (
    <div className="hanzi-ime">
      <FormInput
        className="hanzi-input"
        data-outcome={outcome}
        label={copy.hanzi}
        hint={copy.hanziHint}
        lang="zh-Hans"
        value={value}
        readOnly={disabled}
        onChange={(event) => changeText(event.target.value)}
        onKeyDown={handleKeyDown}
        maxLength={60}
        autoComplete="off"
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={open && visible.length > 0}
        aria-controls={listId}
        aria-activedescendant={open && visible[highlight] ? optionId(highlight) : undefined}
      />
      {open && (
        <div className="hanzi-ime__panel">
          <span className="hanzi-ime__buffer" aria-hidden="true">{buffer}</span>
          {visible.length > 0 ? (
            <ul className="hanzi-ime__list" id={listId} role="listbox" aria-label={copy.hanziCandidates}>
              {visible.map((candidate, index) => (
                <li
                  key={candidate.text}
                  id={optionId(index)}
                  role="option"
                  aria-selected={index === highlight}
                  className="hanzi-ime__option"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => choose(candidate)}
                >
                  <span className="hanzi-ime__key" aria-hidden="true">{index + 1}</span>
                  <span lang="zh-Hans">{candidate.text}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="hanzi-ime__empty" id={listId} role="status">{readings ? copy.hanziNoMatch : copy.hanziLoading}</p>
          )}
          {pageCount > 1 && (
            <span className="hanzi-ime__pages">
              <button type="button" aria-label={copy.previousCandidates} disabled={page === 0}
                onMouseDown={(event) => event.preventDefault()} onClick={() => turnPage(-1)}>‹</button>
              <button type="button" aria-label={copy.nextCandidates} disabled={page >= pageCount - 1}
                onMouseDown={(event) => event.preventDefault()} onClick={() => turnPage(1)}>›</button>
            </span>
          )}
        </div>
      )}
    </div>
  );
}
