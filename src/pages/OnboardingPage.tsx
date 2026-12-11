import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { Sticker } from "@/components/art/Sticker";
import { ChoiceCards, type ChoiceCardOption } from "@/features/onboarding/ChoiceCards";
import type { SpotName } from "@/components/art/Spot";
import { api, messageFor } from "@/features/learning/api";
import { useLearner } from "@/features/learning/learner-context";
import {
  learnerReturnPath,
  protectedPage,
} from "@/features/learning/learner-routes";
import type { LearningProfile } from "@/features/learning/learner-settings";

const durations = [5, 10, 15, 25] as const;

// #region Tranh spot cho từng lựa chọn
const goalSpots: Record<string, SpotName> = {
  hsk: "flag",
  conversation: "teacup",
  work: "briefcase",
  writing: "brush",
  curiosity: "kite",
};
const levelSpots: Record<string, SpotName> = {
  new: "sprout",
  beginner: "book",
  returning: "compass",
};

function toOptions(labels: Record<string, string>, spots: Record<string, SpotName>): ChoiceCardOption[] {
  return Object.entries(labels).map(([value, label]) => ({
    value,
    label,
    spot: spots[value] ?? "lantern",
  }));
}
// #endregion

export default function OnboardingPage() {
  const { learner, locale, copy, setLearningProfile } = useLearner();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [goal, setGoal] = useState<string>(learner.learningProfile?.goal ?? "conversation");
  const [level, setLevel] = useState<string>(learner.learningProfile?.level ?? "new");
  const [minutes, setMinutes] = useState<string>(String(learner.learningProfile?.dailyMinutes ?? 10));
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
    <section className="academy-onboarding onboarding-screen">
      <div className="academy-settings">
        <div className="onboarding-welcome">
          <Sticker pose="map" size="6.5rem" tint="sun" bob />
          <div>
            <h1>{copy.onboarding}</h1>
            <p>{copy.onboardingIntro}</p>
          </div>
        </div>
        <form className="academy-form onboarding-form" onSubmit={submit}>
          <ChoiceCards
            step={1}
            legend={copy.goal}
            name="goal"
            options={toOptions(copy.goals, goalSpots)}
            value={goal}
            disabled={saving}
            onChange={setGoal}
          />
          <ChoiceCards
            step={2}
            legend={copy.level}
            name="level"
            options={toOptions(copy.levels, levelSpots)}
            value={level}
            disabled={saving}
            onChange={setLevel}
          />
          <ChoiceCards
            step={3}
            legend={copy.dailyMinutes}
            name="dailyMinutes"
            options={durations.map((value) => ({ value: String(value), label: copy.minutes(value) }))}
            value={minutes}
            disabled={saving}
            onChange={setMinutes}
          />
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
