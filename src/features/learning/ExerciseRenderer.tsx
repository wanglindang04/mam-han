import { useRef, type ComponentType } from "react";
import { FormInput } from "@/components/ui/FormInput";
import { HanziInput } from "@/features/input/HanziInput";
import { PinyinKeys } from "@/features/input/PinyinKeys";
import { convertToneDigits } from "@/features/input/pinyin";
import { learnerCopy } from "./learner-copy";
import { MatchExercise } from "./MatchExercise";
import type { LearnerPreferences } from "./learner-settings";
import type { Exercise } from "./types";

type RendererProps = {
  exercise: Exercise;
  value: string;
  disabled: boolean;
  onChange: (value: string) => void;
  locale: LearnerPreferences["uiLocale"];
  /** Giản/phồn thể ưu tiên khi gợi ý chữ Hán. */
  script?: LearnerPreferences["scriptPreference"];
  /** Kết quả sau khi kiểm tra; dùng để tô màu đáp án đã chọn. */
  outcome?: "correct" | "incorrect";
};

function SingleChoice({ exercise, value, disabled, onChange, locale, outcome }: RendererProps) {
  const copy = learnerCopy(locale);
  return (
    <fieldset className="academy-options" disabled={disabled}>
      <legend className="sr-only">{copy.chooseOne}</legend>
      {exercise.options.map((option) => (
        <label key={option.id} className="academy-option" data-outcome={value === option.id ? outcome : undefined}>
          <input type="radio" name="choice" checked={value === option.id} onChange={() => onChange(option.id)} />
          <span lang={/\p{Script=Han}/u.test(option.text) ? "zh-Hans" : "vi"}>{option.text}</span>
        </label>
      ))}
    </fieldset>
  );
}

function PinyinInput({ value, disabled, onChange, locale, outcome }: RendererProps) {
  const copy = learnerCopy(locale);
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <div className="pinyin-field">
      <FormInput
        ref={inputRef}
        className="pinyin-input"
        data-outcome={outcome}
        label={copy.pinyin}
        hint={copy.pinyinHint}
        value={value}
        readOnly={disabled}
        onChange={(event) => onChange(convertToneDigits(event.target.value))}
        maxLength={120}
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
        onKeyDown={(event) => {
          if (event.key === "Enter" && (event.nativeEvent.isComposing || event.keyCode === 229)) event.preventDefault();
        }}
      />
      <PinyinKeys value={value} disabled={disabled} onChange={onChange} locale={locale} inputRef={inputRef} />
    </div>
  );
}

function HanziExercise({ script = "simplified", ...props }: RendererProps) {
  return <HanziInput {...props} script={script} />;
}

const renderers: Record<string, ComponentType<RendererProps>> = {
  "singleChoice:1": SingleChoice,
  "pinyin:1": PinyinInput,
  "hanzi:1": HanziExercise,
  "match:1": MatchExercise,
};

export function supportsExercise(exercise: Exercise) {
  return Object.hasOwn(renderers, `${exercise.type}:${exercise.schemaVersion}`);
}

export function ExerciseRenderer(props: RendererProps) {
  const copy = learnerCopy(props.locale);
  const Renderer = renderers[`${props.exercise.type}:${props.exercise.schemaVersion}`];
  return Renderer ? <Renderer {...props} /> : <p role="alert">{copy.unsupportedExercise}</p>;
}
