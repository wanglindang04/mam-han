import { Link, useOutletContext } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { ApiError, messageFor } from "./api";
import type { LearnerContext } from "./learner-context";
import { learnerCopy } from "./learner-copy";

export function ResourceNotice({
  error,
  retry,
}: {
  error?: Error;
  retry: () => void;
}) {
  const context = useOutletContext<LearnerContext | null>();
  const locale = context?.learner.preferences.uiLocale ?? "vi-VN";
  const copy = learnerCopy(locale);
  if (!error) return <p role="status">{copy.loading}</p>;
  return (
    <div className="academy-notice" role="alert">
      <p>{messageFor(error, locale)}</p>
      {error instanceof ApiError && error.status === 401 ? (
        <Link to="/login">{copy.login}</Link>
      ) : error instanceof ApiError &&
        [
          "EMAIL_VERIFICATION_REQUIRED",
          "MFA_SETUP_REQUIRED",
          "CONSENT_REQUIRED",
        ].includes(error.code) ? (
        <Link to="/account">{copy.account}</Link>
      ) : (
        <Button type="button" variant="secondary" onClick={retry}>
          {copy.retry}
        </Button>
      )}
    </div>
  );
}
