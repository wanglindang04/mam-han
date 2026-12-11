import { Spot, type SpotName } from "@/components/art/Spot";

export interface ChoiceCardOption {
  value: string;
  label: string;
  /** Tranh spot đại diện cho lựa chọn; bỏ trống để hiện dạng chip gọn. */
  spot?: SpotName;
}

interface ChoiceCardsProps {
  /** Câu hỏi hiển thị làm legend của nhóm. */
  legend: string;
  step: number;
  name: string;
  options: ChoiceCardOption[];
  value: string;
  disabled?: boolean;
  onChange: (value: string) => void;
}

// Nhóm radio thật (form + bàn phím mũi tên), trình bày dạng thẻ tranh hoặc chip.
export function ChoiceCards({ legend, step, name, options, value, disabled, onChange }: ChoiceCardsProps) {
  const compact = options.every((option) => !option.spot);

  return (
    <fieldset className="onboarding-step" disabled={disabled}>
      <legend className="onboarding-step__title">
        <span aria-hidden="true">{step}</span> {legend}
      </legend>
      <div className={compact ? "choice-chips" : "choice-cards"}>
        {options.map((option) => (
          <label key={option.value} className={compact ? "choice-chip" : "choice-card raised-interactive"}>
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
            />
            {option.spot && <Spot name={option.spot} size="3.6rem" className="choice-card__spot" />}
            <span className="choice-card__label">{option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
