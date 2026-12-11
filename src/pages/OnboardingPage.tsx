import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { FormSelect } from "@/components/ui/FormSelect";
import { api, messageFor } from "@/features/learning/api";
import { useLearner } from "@/features/learning/learner-context";
import {
  learnerReturnPath,
  protectedPage,
} from "@/features/learning/learner-routes";
import type { LearningProfile } from "@/features/learning/learner-settings";

const durations = [5, 10, 15, 25] as const;

export default function OnboardingPage() {
  const { learner, locale, copy, setLearningProfile } = useLearner();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const profile = learner.learningProfile;
  const requestedPath = learnerReturnPath(location.state?.returnTo);
  const returnTo =
    protectedPage(requestedPath) === "onboarding" ? "/learn" : requestedPath;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const fields = new FormData(event.currentTarget);
    setSaving(true);
    setError("");
    try {
      const saved = await api<LearningProfile>("/me/learning-profile", {
        method: "PUT",
        body: JSON.stringify({
          goal: fields.get("goal"),
          level: fields.get("level"),
          dailyMinutes: Number(fields.get("dailyMinutes")),
        }),
      });
      setLearningProfile(saved);
      navigate(returnTo, { replace: true });
    } catch (cause) {
      setError(messageFor(cause, locale));
      setSaving(false);
    }
  }

  return (
    <section className="academy-onboarding">
      <div className="academy-settings">
        <h1>{copy.onboarding}</h1>
        <p>{copy.onboardingIntro}</p>
        <form className="academy-panel academy-form" onSubmit={submit}>
          <FormSelect
            label={copy.goal}
            name="goal"
            disabled={saving}
            defaultValue={profile?.goal ?? "conversation"}
          >
            {Object.entries(copy.goals).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </FormSelect>
          <FormSelect
            label={copy.level}
            name="level"
            disabled={saving}
            defaultValue={profile?.level ?? "new"}
          >
            {Object.entries(copy.levels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </FormSelect>
          <FormSelect
            label={copy.dailyMinutes}
            name="dailyMinutes"
            disabled={saving}
            defaultValue={profile?.dailyMinutes ?? 10}
          >
            {durations.map((value) => (
              <option key={value} value={value}>
                {copy.minutes(value)}
              </option>
            ))}
          </FormSelect>
          {error && (
            <p className="academy-error" role="alert">
              {error}
            </p>
          )}
          <Button type="submit" loading={saving}>
            {copy.saveGoal}
          </Button>
        </form>
        <div className="academy-actions">
          <Link to={returnTo}>
            {profile ? copy.backToJourney : copy.skipGoal}
          </Link>
          <Link to="/placement">
            {locale === "en-US"
              ? "Check my starting point (optional)"
              : "Kiểm tra điểm bắt đầu (tùy chọn)"}
          </Link>
        </div>
      </div>
      <div className="academy-side-art academy-goals-art" aria-hidden="true" />
    </section>
  );
}
