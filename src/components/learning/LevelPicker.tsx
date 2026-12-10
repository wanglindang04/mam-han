import { useId } from "react";
import { levels as defaultLevels, type Level } from "@/data/curriculum";
export function LevelPicker({
  value,
  onChange,
  levels = defaultLevels,
}: {
  value: Level;
  onChange: (level: Level) => void;
  levels?: Level[];
}) {
  const id = useId();
  return (
    <fieldset className="level-picker">
      <legend className="sr-only">Chọn cấp độ học</legend>
      {levels.map((level) => (
        <label
          className={`level-option ${value === level ? "is-selected" : ""}`}
          key={level}
        >
          <input
            type="radio"
            name={id}
            value={level}
            checked={value === level}
            onChange={() => onChange(level)}
          />
          <span>HSK {level}</span>
        </label>
      ))}
    </fieldset>
  );
}
