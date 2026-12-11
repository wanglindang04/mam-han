import { useEffect, useState } from "react";
import {
  Navigate,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { AcademyBrand } from "./AcademyBrand";
import { ApiError, api, messageFor } from "./api";
import { learnerCopy } from "./learner-copy";
import { isJourneyAttempt, protectedPage } from "./learner-routes";
import type { LearnerContext } from "./learner-context";
import type { LearnerPreferences, LearningProfile } from "./learner-settings";
import { ResourceNotice } from "./ResourceNotice";
import type { Learner } from "./types";
import { useApiResource } from "./useApiResource";
import "@/styles/world-map.css";

export function LearnerShell() {
  const session = useApiResource<Learner>("/me");
  const location = useLocation();
  const navigate = useNavigate();
  const [leaving, setLeaving] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const [preferences, setPreferences] = useState<LearnerPreferences>();
  const [profile, setLearningProfile] = useState<LearningProfile>();
  const learner = session.data && {
    ...session.data,
    preferences: preferences ?? session.data.preferences,
    learningProfile: profile ?? session.data.learningProfile,
  };
  const locale = learner?.preferences?.uiLocale ?? "vi-VN";
  const copy = learnerCopy(locale);
  const page = protectedPage(location.pathname);
  const mapVisible =
    page === "journey" || isJourneyAttempt(location.pathname, location.state);

  useEffect(() => {
    document.documentElement.lang = locale;
    if (page) document.title = `${copy[page]} — Mầm Hán`;
    return () => {
      document.documentElement.lang = "vi";
    };
  }, [locale, copy, page]);

  async function logout() {
    setLeaving(true);
    setLogoutError("");
    try {
      await api("/auth/logout", { method: "POST" });
      navigate("/login", { replace: true });
    } catch (error) {
      setLogoutError(messageFor(error, locale));
      setLeaving(false);
    }
  }

  if (session.error instanceof ApiError && session.error.status === 401) {
    return (
      <Navigate to="/login" replace state={{ returnTo: location.pathname }} />
    );
  }

  return (
    <div className={mapVisible ? "academy academy--journey" : "academy"}>
      <header className="academy-header">
        <AcademyBrand />
        {learner && (
          <>
            <nav aria-label={copy.navigation}>
              <NavLink to="/learn">{copy.journey}</NavLink>
              <NavLink to="/review">{copy.review}</NavLink>
              <NavLink to="/settings">{copy.settings}</NavLink>
              <NavLink to="/account">{copy.account}</NavLink>
            </nav>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              loading={leaving}
              onClick={logout}
            >
              {copy.logout}
            </Button>
          </>
        )}
      </header>
      <main id="main" className="academy-main">
        {logoutError && (
          <p
            role="alert"
            className={
              mapVisible ? "academy-error world-shell-error" : "academy-error"
            }
          >
            {logoutError}
          </p>
        )}
        {learner ? (
          <Outlet
            context={
              {
                learner,
                setPreferences,
                setLearningProfile,
              } satisfies LearnerContext
            }
          />
        ) : mapVisible ? (
          <div className="world-loading">
            <ResourceNotice error={session.error} retry={session.reload} />
          </div>
        ) : (
          <ResourceNotice error={session.error} retry={session.reload} />
        )}
      </main>
    </div>
  );
}
