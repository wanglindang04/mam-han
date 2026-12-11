import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { ExerciseRenderer } from "@/features/learning/ExerciseRenderer";
import { messageFor } from "@/features/learning/api";
import type { Exercise } from "@/features/learning/types";

export function PlacementQuestion({
  question,
  save,
  locale,
}: {
  question: Exercise;
  save: (value: string) => Promise<void>;
  locale: "vi-VN" | "en-US";
}) {
  const [value, setValue] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !value.trim()) return;
    setBusy(true);
    setError("");
    try {
      await save(value);
    } catch (cause) {
      setError(messageFor(cause, locale));
      setBusy(false);
    }
  }
  return (
    <form
      className="academy-panel academy-form academy-question"
      onSubmit={submit}
    >
      <h2 ref={heading} tabIndex={-1} lang="vi">
        {question.prompt}
      </h2>
      <p
        className="academy-cue"
        lang={/\p{Script=Han}/u.test(question.cue) ? "zh-Hans" : "vi"}
      >
        {question.cue}
      </p>
      <ExerciseRenderer
        exercise={question}
        value={value}
        onChange={setValue}
        disabled={busy}
        locale={locale}
      />
      {error && (
        <p role="alert" className="academy-error">
          {error}
        </p>
      )}
      <Button type="submit" disabled={!value.trim()} loading={busy}>
        {locale === "en-US" ? "Save and continue" : "Lưu và tiếp tục"}
      </Button>
    </form>
  );
}
