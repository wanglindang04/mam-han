import { lazy, Suspense, useEffect } from "react";
import { Link, Route, Routes, useLocation } from "react-router-dom";
import HomePage from "./pages/HomePage";
import { protectedPage } from "./features/learning/learner-routes";

const ShowcasePage = lazy(() => import("./pages/ShowcasePage"));
const AuthPage = lazy(() => import("./pages/AuthPage"));
const JourneyExperience = lazy(
  () => import("./features/learning/JourneyExperience"),
);
const ReviewPage = lazy(() => import("./pages/ReviewPage"));
const SettingsPage = lazy(() => import("./pages/SettingsPage"));
const OnboardingPage = lazy(() => import("./pages/OnboardingPage"));
const TrialPage = lazy(() => import("./pages/TrialPage"));
const AccountPage = lazy(() => import("./pages/AccountPage"));
const PlacementPage = lazy(() => import("./pages/PlacementPage"));
const RecoveryPage = lazy(() => import("./pages/RecoveryPage"));
const DataNoticePage = lazy(() => import("./pages/DataNoticePage"));
const LearnerShell = lazy(() =>
  import("./features/learning/LearnerShell").then((module) => ({
    default: module.LearnerShell,
  })),
);
const AttemptPage = lazy(() =>
  import("./pages/LessonPages").then((module) => ({
    default: module.AttemptPage,
  })),
);
const ResultPage = lazy(() =>
  import("./pages/LessonPages").then((module) => ({
    default: module.ResultPage,
  })),
);

const titles: Record<string, string> = {
  "/showcase": "Thư viện giao diện",
  "/login": "Đăng nhập",
  "/register": "Tạo tài khoản",
  "/trial": "Học thử tiếng Trung",
  "/forgot-password": "Quên mật khẩu",
  "/reset-password": "Đặt lại mật khẩu",
  "/verify-email": "Xác minh email",
  "/data-notice": "Thông báo dữ liệu",
};

function RouteEffects() {
  const { pathname, hash, key } = useLocation();
  useEffect(() => {
    if (!protectedPage(pathname)) {
      const title = titles[pathname.replace(/\/$/, "")];
      document.title = title
        ? `${title} — Mầm Hán`
        : "Mầm Hán — Mỗi ngày một chút lớn lên";
    }
    const frame = requestAnimationFrame(() => {
      if (!hash) {
        window.scrollTo(0, 0);
        return;
      }
      const target = document.getElementById(hash.slice(1));
      target?.scrollIntoView();
      if (target?.getAttribute("tabindex") === "-1")
        target.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname, hash, key]);
  return null;
}

export function App() {
  return (
    <>
      <a className="skip-link" href="#main">
        Đến nội dung chính
      </a>
      <Suspense
        fallback={
          <main id="main" className="container py-16" role="status">
            Đang tải…
          </main>
        }
      >
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/showcase" element={<ShowcasePage />} />
          <Route path="/login" element={<AuthPage key="login" />} />
          <Route
            path="/register"
            element={<AuthPage key="register" register />}
          />
          <Route path="/trial" element={<TrialPage />} />
          <Route
            path="/forgot-password"
            element={<RecoveryPage mode="forgot" />}
          />
          <Route
            path="/reset-password"
            element={<RecoveryPage key="reset" mode="reset" />}
          />
          <Route
            path="/verify-email"
            element={<RecoveryPage key="verify" mode="verify" />}
          />
          <Route path="/data-notice" element={<DataNoticePage />} />
          <Route element={<LearnerShell />}>
            <Route element={<JourneyExperience />}>
              <Route path="/learn" element={<></>} />
              <Route path="/lesson/attempt/:id" element={<AttemptPage />} />
              <Route
                path="/lesson/attempt/:id/result"
                element={<ResultPage />}
              />
            </Route>
            <Route path="/review" element={<ReviewPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/account" element={<AccountPage />} />
            <Route path="/placement" element={<PlacementPage />} />
            <Route path="/onboarding" element={<OnboardingPage />} />
          </Route>
          <Route
            path="*"
            element={
              <main id="main" className="container py-16">
                <h1>Không tìm thấy trang</h1>
                <Link to="/">Về trang chủ</Link>
              </main>
            }
          />
        </Routes>
        <RouteEffects />
      </Suspense>
    </>
  );
}
