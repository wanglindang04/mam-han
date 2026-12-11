import { PaintedIcon } from "@/components/art/PaintedIcon";
import { useEffect, useState } from "react";
import {
  Navigate,
  Link,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { AcademyBrand } from "./AcademyBrand";
import { ApiError, api, messageFor } from "./api";
import { learnerCopy } from "./learner-copy";
import { isJourneyAttempt, protectedPage } from "./learner-routes";
import type { LearnerContext } from "./learner-context";
import type { LearnerPreferences, LearningProfile } from "./learner-settings";
import { ResourceNotice } from "./ResourceNotice";
import type { Learner } from "./types";
import { useApiResource } from "./useApiResource";
import { UserAvatar } from "@/features/account/UserAvatar";
import "@/styles/world-map.css";

export function LearnerShell() {
  const session = useApiResource<Learner>("/me");
  const location = useLocation();
  const navigate = useNavigate();
  const [leaving, setLeaving] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const [preferences, setPreferences] = useState<LearnerPreferences>();
  const [profile, setLearningProfile] = useState<LearningProfile>();
  const [avatarId, setAvatarId] = useState<string | null>();
  const learner = session.data && {
    ...session.data,
    avatarId: avatarId === undefined ? session.data.avatarId : avatarId,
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
      {/* Cùng kiểu thanh viên thuốc của trang chủ (SiteHeader); mobile chuyển thành thanh tab dưới đáy. */}
      <header className="academy-header academy-header--learner">
        <AcademyBrand />
        {learner && (
          <>
            <nav aria-label={copy.navigation} className="learner-nav">
              <NavLink to="/learn">
                <PaintedIcon name="journey" size={26} />
                {copy.journey}
              </NavLink>
              <NavLink to="/review">
                <PaintedIcon name="review" size={26} />
                {copy.review}
              </NavLink>
              <NavLink to="/settings">
                <PaintedIcon name="settings" size={26} />
                {copy.settings}
              </NavLink>
              <NavLink to="/account">
                <PaintedIcon name="account" size={26} />
                {copy.account}
              </NavLink>
              {learner.permissions.includes("Admin.Access") && (
                <NavLink to="/admin">
                  <PaintedIcon name="village" size={26} />
                  {locale === "en-US" ? "Admin" : "Quản trị"}
                </NavLink>
              )}
            </nav>
            <div className="learner-user">
              <Link to="/account" className="learner-avatar-link" aria-label={locale === "en-US" ? "Account" : "Tài khoản"}>
                <UserAvatar className="learner-avatar" avatarId={learner.avatarId} displayName={learner.displayName} />
              </Link>
              <button
                type="button"
                className="learner-logout"
                disabled={leaving}
                aria-busy={leaving}
                onClick={logout}
              >
                {copy.logout}
              </button>
            </div>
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
                setAvatarId,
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
