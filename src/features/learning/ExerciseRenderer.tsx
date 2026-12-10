import type { ComponentType } from "react";
import { FormInput } from "@/components/ui/FormInput";
import { learnerCopy } from "./learner-copy";
import type { LearnerPreferences } from "./learner-settings";
import type { Exercise } from "./types";

type RendererProps = {
  exercise: Exercise;
  value: string;
  disabled: boolean;
  onChange: (value: string) => void;
  locale: LearnerPreferences["uiLocale"];
};

function SingleChoice({ exercise, value, disabled, onChange, locale }: RendererProps) {
  const copy = learnerCopy(locale);
  return (
    <fieldset className="academy-options" disabled={disabled}>
      <legend className="sr-only">{copy.chooseOne}</legend>
      {exercise.options.map((option) => (
        <label key={option.id} className="academy-option">
          <input type="radio" name="choice" checked={value === option.id} onChange={() => onChange(option.id)} />
          <span lang={/\p{Script=Han}/u.test(option.text) ? "zh-Hans" : "vi"}>{option.text}</span>
        </label>
      ))}
    </fieldset>
  );
}

function PinyinInput({ value, disabled, onChange, locale }: RendererProps) {
  const copy = learnerCopy(locale);
  return (
    <FormInput
      label={copy.pinyin}
      hint={copy.pinyinHint}
      value={value}
      readOnly={disabled}
      onChange={(event) => onChange(event.target.value)}
      maxLength={120}
      autoComplete="off"
      autoCapitalize="off"
      spellCheck={false}
      onKeyDown={(event) => {
        if (event.key === "Enter" && (event.nativeEvent.isComposing || event.keyCode === 229)) event.preventDefault();
      }}
    />
  );
}

const renderers: Record<string, ComponentType<RendererProps>> = {
  "singleChoice:1": SingleChoice,
  "pinyin:1": PinyinInput,
};

export function supportsExercise(exercise: Exercise) {
  return Object.hasOwn(renderers, `${exercise.type}:${exercise.schemaVersion}`);
}

export function ExerciseRenderer(props: RendererProps) {
  const copy = learnerCopy(props.locale);
  const Renderer = renderers[`${props.exercise.type}:${props.exercise.schemaVersion}`];
  return Renderer ? <Renderer {...props} /> : <p role="alert">{copy.unsupportedExercise}</p>;
}
