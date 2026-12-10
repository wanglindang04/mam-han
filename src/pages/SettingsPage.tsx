import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { FormInput } from "@/components/ui/FormInput";
import { FormSelect } from "@/components/ui/FormSelect";
import { api, messageFor } from "@/features/learning/api";
import { useLearner } from "@/features/learning/learner-context";
import type { LearnerPreferences } from "@/features/learning/learner-settings";

export default function SettingsPage() {
  const { learner, locale, copy, setPreferences } = useLearner();
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");
  const [error, setError] = useState("");
  const preferences = learner.preferences;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "saving") return;
    const fields = new FormData(event.currentTarget);
    const changed = Object.fromEntries(
      (Object.keys(preferences) as (keyof LearnerPreferences)[]).flatMap((key) => {
        const value = fields.get(key);
        return typeof value === "string" && value.trim() !== preferences[key] ? [[key, value.trim()]] : [];
      }),
    );
    setError("");
    if (!Object.keys(changed).length) {
      setStatus("saved");
      return;
    }
    setStatus("saving");
    try {
      const saved = await api<LearnerPreferences>("/me/preferences", { method: "PATCH", body: JSON.stringify(changed) });
      setPreferences(saved);
      setStatus("saved");
    } catch (cause) {
      setError(messageFor(cause, locale));
      setStatus("idle");
    }
  }

  return (
    <section className="academy-settings">
      <h1>{copy.settings}</h1>
      <form className="academy-panel academy-form" onSubmit={submit} onChange={() => {
        if (status === "saved") setStatus("idle");
      }}>
        <h2>{copy.displayPreferences}</h2>
        <FormSelect label={copy.uiLanguage} name="uiLocale" disabled={status === "saving"} defaultValue={preferences.uiLocale}>
          <option value="vi-VN" lang="vi">Tiếng Việt</option>
          <option value="en-US" lang="en">English</option>
        </FormSelect>
        <FormSelect label={copy.supportLanguage} name="supportLocale" disabled={status === "saving"} defaultValue={preferences.supportLocale}>
          <option value="vi" lang="vi">Tiếng Việt</option>
          <option value="en" lang="en">English</option>
        </FormSelect>
        <FormSelect label={copy.script} name="scriptPreference" disabled={status === "saving"} defaultValue={preferences.scriptPreference}>
          <option value="simplified">{copy.simplified}</option>
          <option value="traditional">{copy.traditional}</option>
          <option value="both">{copy.both}</option>
        </FormSelect>
        <FormSelect label={copy.pinyin} name="pinyinMode" disabled={status === "saving"} defaultValue={preferences.pinyinMode}>
          <option value="always">{copy.always}</option>
          <option value="onTap">{copy.onTap}</option>
          <option value="hide">{copy.hide}</option>
        </FormSelect>
        <FormInput label={copy.timezone} hint={copy.timezoneHint} name="timezone" disabled={status === "saving"}
          defaultValue={preferences.timezone} required maxLength={80} />
        {error && <p className="academy-error" role="alert">{error}</p>}
        {status === "saved" && <p role="status">{copy.saved}</p>}
        <Button type="submit" loading={status === "saving"}>{copy.saveSettings}</Button>
      </form>
      <div className="academy-actions">
        <Link to="/onboarding">{copy.onboarding}</Link>
      </div>
    </section>
  );
}
