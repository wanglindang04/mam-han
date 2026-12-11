// Thanh chặng của bài nhiều chặng: Thẻ từ → Ghép nghĩa → … → Gõ. Chặng đã xong được đánh dấu,
// chặng đang làm có aria-current="step". Bài không có tên chặng thì không hiện gì.
import type { Exercise } from "./types";

type Stage = { name: string; first: number; last: number };

/** Gom các câu liền nhau cùng tên chặng. */
export function stagesOf(exercises: Exercise[]): Stage[] {
  const stages: Stage[] = [];
  exercises.forEach((exercise, index) => {
    const name = exercise.stage;
    if (!name) return;
    const last = stages.at(-1);
    if (last && last.name === name && last.last === index - 1) last.last = index;
    else stages.push({ name, first: index, last: index });
  });
  return stages;
}

export function StageTrail({ exercises, answered, showingCards, cardsLabel, label }: {
  exercises: Exercise[];
  /** Số câu đã trả lời (câu được trả lời theo thứ tự). */
  answered: number;
  showingCards: boolean;
  /** Tên chặng thẻ từ; bỏ trống nếu bài không có thẻ. */
  cardsLabel?: string;
  label: string;
}) {
  const stages = stagesOf(exercises);
  if (!stages.length) return null;
  const items = [
    ...(cardsLabel ? [{ name: cardsLabel, done: !showingCards, current: showingCards }] : []),
    ...stages.map((stage) => ({
      name: stage.name,
      done: answered > stage.last,
      current: !showingCards && answered >= stage.first && answered <= stage.last,
    })),
  ];
  return (
    <ol className="stage-trail" aria-label={label}>
      {items.map((item) => (
        <li
          key={item.name}
          className="stage-trail__item"
          data-state={item.current ? "current" : item.done ? "done" : "todo"}
          aria-current={item.current ? "step" : undefined}
        >
          {item.name}
        </li>
      ))}
    </ol>
  );
}
