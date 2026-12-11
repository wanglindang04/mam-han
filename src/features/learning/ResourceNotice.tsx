import { Link, useOutletContext } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { Sticker } from "@/components/art/Sticker";
import { ApiError, messageFor } from "./api";
import type { LearnerContext } from "./learner-context";
import { learnerCopy } from "./learner-copy";

const accountErrorCodes = ["EMAIL_VERIFICATION_REQUIRED", "MFA_SETUP_REQUIRED", "CONSENT_REQUIRED", "PASSWORD_CHANGE_REQUIRED"];

export function ResourceNotice({ error, retry }: { error?: Error; retry: () => void }) {
  const context = useOutletContext<LearnerContext | null>();
  const locale = context?.learner.preferences.uiLocale ?? "vi-VN";
  const copy = learnerCopy(locale);

  if (!error) {
    return (
      <div className="state-notice state-loading" role="status">
        <Sticker pose="read" size="6.5rem" bob />
        <p>{copy.loading}</p>
      </div>
    );
  }

  const needsLogin = error instanceof ApiError && error.status === 401;
  const needsAccount = error instanceof ApiError && accountErrorCodes.includes(error.code);

  return (
    <div className="state-notice state-error academy-notice" role="alert">
      <Sticker pose="think" tint="coral" size="6.5rem" />
      <p>{messageFor(error, locale)}</p>
      {needsLogin ? (
        <Link className="button button-primary button-sm" to="/login">
          {copy.login}
        </Link>
      ) : needsAccount ? (
        <Link className="button button-primary button-sm" to="/account">
          {copy.account}
        </Link>
      ) : (
        <Button type="button" variant="secondary" size="sm" onClick={retry}>
          {copy.retry}
        </Button>
      )}
    </div>
  );
}
