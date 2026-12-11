// Soạn câu ghép nối: mỗi cặp là một mục cột trái (L…) và mục cột phải (R…) đúng của nó.
import { TextField, type ExerciseValue } from "./ContentFields";

type Pair = { left: string; right: string };

// #region Chuyển đổi giữa danh sách cặp và options/expected
export function pairsOf(value: Pick<ExerciseValue, "options" | "expected">): Pair[] {
  const textOf = (id: string) => value.options.find((option) => option.id === id)?.text ?? "";
  return value.expected
    .split(",")
    .filter(Boolean)
    .map((pair) => pair.split("="))
    .map(([left, right]) => ({ left: textOf(left), right: textOf(right) }));
}

export function matchFields(pairs: Pair[]): Pick<ExerciseValue, "options" | "expected"> {
  return {
    options: pairs.flatMap((pair, index) => [
      { id: `L${index + 1}`, text: pair.left },
      { id: `R${index + 1}`, text: pair.right },
    ]),
    expected: pairs.map((_, index) => `L${index + 1}=R${index + 1}`).join(","),
  };
}

export const blankPairs = (): Pair[] => [1, 2, 3].map(() => ({ left: "", right: "" }));
// #endregion

export function MatchPairsFields({ value, onChange }: {
  value: ExerciseValue;
  onChange: (fields: Pick<ExerciseValue, "options" | "expected">) => void;
}) {
  const pairs = pairsOf(value);
  const update = (next: Pair[]) => onChange(matchFields(next));
  const edit = (index: number, side: keyof Pair, text: string) =>
    update(pairs.map((pair, i) => (i === index ? { ...pair, [side]: text } : pair)));

  return (
    <fieldset className="admin-match-pairs">
      <legend>Các cặp ghép (2–5 cặp, học viên thấy hai cột bị xáo trộn)</legend>
      {pairs.map((pair, index) => (
        <div className="admin-form-grid" key={index}>
          <TextField label={`Cột trái ${index + 1}`} value={pair.left} onChange={(text) => edit(index, "left", text)} />
          <TextField label={`Cột phải ${index + 1}`} value={pair.right} onChange={(text) => edit(index, "right", text)} />
        </div>
      ))}
      <div className="admin-match-pairs__actions">
        <button className="admin-text-link" type="button" disabled={pairs.length >= 5}
          onClick={() => update([...pairs, { left: "", right: "" }])}>
          Thêm cặp
        </button>
        <button className="admin-text-link" type="button" disabled={pairs.length <= 2}
          onClick={() => update(pairs.slice(0, -1))}>
          Bỏ cặp cuối
        </button>
      </div>
    </fieldset>
  );
}
