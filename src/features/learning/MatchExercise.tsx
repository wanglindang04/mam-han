// Câu ghép nối: chạm một mục ở cột trái (chữ Hán) rồi một mục ở cột phải (nghĩa / cách đọc).
// Chạm lại mục đã ghép để gỡ cặp. Chỉ gửi đáp án khi mọi mục đã có cặp: "L…=R…,L…=R…".
import { useState } from "react";
import type { LearnerPreferences } from "./learner-settings";
import type { Exercise } from "./types";

type Option = Exercise["options"][number];

type MatchProps = {
  exercise: Exercise;
  value: string;
  disabled: boolean;
  onChange: (value: string) => void;
  locale: LearnerPreferences["uiLocale"];
  outcome?: "correct" | "incorrect";
};

const matchCopy = {
  "vi-VN": {
    columns: "Chữ Hán",
    answers: "Đáp án",
    pairedWith: (text: string) => `đã ghép với ${text}`,
    selected: "đang chọn",
    progress: (done: number, total: number) => `Đã ghép ${done}/${total} cặp`,
  },
  "en-US": {
    columns: "Characters",
    answers: "Answers",
    pairedWith: (text: string) => `matched with ${text}`,
    selected: "selected",
    progress: (done: number, total: number) => `${done}/${total} pairs matched`,
  },
};

// #region Đổi qua lại giữa danh sách cặp và chuỗi đáp án
function parsePairs(value: string) {
  return new Map(value.split(",").filter(Boolean).map((pair) => pair.split("=") as [string, string]));
}

function serialize(pairs: Map<string, string>) {
  return [...pairs].map(([left, right]) => `${left}=${right}`).join(",");
}
// #endregion

export function MatchExercise({ exercise, value, disabled, onChange, locale, outcome }: MatchProps) {
  const copy = matchCopy[locale] ?? matchCopy["vi-VN"];
  const lefts = exercise.options.filter((option) => option.id.startsWith("L"));
  const rights = exercise.options.filter((option) => option.id.startsWith("R"));
  // Giữ cặp đang ghép dở ở đây; ô cha chỉ nhận đáp án khi đủ cặp.
  const [pairs, setPairs] = useState(() => parsePairs(value));
  const [selected, setSelected] = useState<string | null>(null);

  const partnerOf = (id: string) =>
    id.startsWith("L") ? pairs.get(id) : [...pairs].find(([, right]) => right === id)?.[0];
  const pairNumber = (id: string) => {
    const left = id.startsWith("L") ? id : partnerOf(id);
    return left && pairs.has(left) ? [...pairs.keys()].indexOf(left) + 1 : 0;
  };

  function update(next: Map<string, string>) {
    setPairs(next);
    onChange(next.size === lefts.length ? serialize(next) : "");
  }

  function choose(id: string) {
    if (disabled) return;
    const partner = partnerOf(id);
    if (partner) {
      // Gỡ cặp cũ, giữ mục vừa chạm ở trạng thái đang chọn để ghép lại.
      const next = new Map(pairs);
      next.delete(id.startsWith("L") ? id : partner);
      update(next);
      setSelected(id);
      return;
    }
    if (!selected || selected === id || selected[0] === id[0]) {
      setSelected(selected === id ? null : id);
      return;
    }
    const [left, right] = id.startsWith("L") ? [id, selected] : [selected, id];
    update(new Map(pairs).set(left, right));
    setSelected(null);
  }

  const textOf = (id: string | undefined) => exercise.options.find((option) => option.id === id)?.text ?? "";
  const renderColumn = (items: Option[], label: string) => (
    <ul className="match-column" aria-label={label}>
      {items.map((option) => {
        const partner = partnerOf(option.id);
        const number = pairNumber(option.id);
        const isHanzi = /\p{Script=Han}/u.test(option.text);
        const state = [partner ? copy.pairedWith(textOf(partner)) : "", selected === option.id ? copy.selected : ""]
          .filter(Boolean).join(", ");
        return (
          <li key={option.id}>
            <button
              type="button"
              className="match-item"
              data-hanzi={isHanzi || undefined}
              data-pair={number || undefined}
              data-outcome={number ? outcome : undefined}
              aria-pressed={selected === option.id}
              aria-label={state ? `${option.text}, ${state}` : option.text}
              disabled={disabled}
              onClick={() => choose(option.id)}
            >
              {number > 0 && <span className="match-item__badge" aria-hidden="true">{number}</span>}
              <span lang={isHanzi ? "zh-Hans" : "vi"}>{option.text}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );

  return (
    <div className="match-board" data-outcome={outcome}>
      <div className="match-columns">
        {renderColumn(lefts, copy.columns)}
        {renderColumn(rights, copy.answers)}
      </div>
      <p className="match-progress" aria-live="polite">{copy.progress(pairs.size, lefts.length)}</p>
    </div>
  );
}
