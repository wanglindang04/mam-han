import { lazy, Suspense, useEffect } from "react";
import { Link, Route, Routes, useLocation } from "react-router-dom";
import HomePage from "./pages/HomePage";
import { protectedPage } from "./features/learning/learner-routes";

const ShowcasePage = lazy(() => import("./pages/ShowcasePage"));
const AuthPage = lazy(() => import("./pages/AuthPage"));
const LearnPage = lazy(() => import("./pages/LearnPage"));
const ReviewPage = lazy(() => import("./pages/ReviewPage"));
const SettingsPage = lazy(() => import("./pages/SettingsPage"));
const OnboardingPage = lazy(() => import("./pages/OnboardingPage"));
const TrialPage = lazy(() => import("./pages/TrialPage"));
const LearnerShell = lazy(() => import("./features/learning/LearnerShell").then((module) => ({ default: module.LearnerShell })));
const AttemptPage = lazy(() => import("./pages/LessonPages").then((module) => ({ default: module.AttemptPage })));
const ResultPage = lazy(() => import("./pages/LessonPages").then((module) => ({ default: module.ResultPage })));

const titles: Record<string, string> = {
  "/showcase": "Thư viện giao diện",
  "/login": "Đăng nhập",
  "/register": "Tạo tài khoản",
  "/trial": "Học thử tiếng Trung",
};

function RouteEffects() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!protectedPage(pathname)) {
      const title = titles[pathname.replace(/\/$/, "")];
      document.title = title ? `${title} — Mầm Hán` : "Mầm Hán — Mỗi ngày một chút lớn lên";
    }
    const frame = requestAnimationFrame(() => {
      if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
      else window.scrollTo(0, 0);
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname, hash]);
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
          <Route path="/register" element={<AuthPage key="register" register />} />
          <Route path="/trial" element={<TrialPage />} />
          <Route element={<LearnerShell />}>
            <Route path="/learn" element={<LearnPage />} />
            <Route path="/review" element={<ReviewPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/onboarding" element={<OnboardingPage />} />
            <Route path="/lesson/attempt/:id" element={<AttemptPage />} />
            <Route path="/lesson/attempt/:id/result" element={<ResultPage />} />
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
