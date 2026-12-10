import { Suspense, useLayoutEffect, useRef, type ReactNode } from "react";
import { Outlet, useLocation, useNavigate, useOutletContext } from "react-router-dom";
import { Icon } from "@/components/ui/Icon";
import LearnPage from "@/pages/LearnPage";
import { useLearner, type LearnerContext } from "./learner-context";
import { isJourneyAttempt, protectedPage } from "./learner-routes";

export default function JourneyExperience() {
  const { pathname, state } = useLocation();
  const context = useOutletContext<LearnerContext>();
  const embedded = isJourneyAttempt(pathname, state);
  const onMap = protectedPage(pathname) === "journey";
  const content = <Outlet context={context} />;

  return (
    <>
      {(onMap || embedded) && <LearnPage />}
      {embedded ? <MapLessonDialog>{content}</MapLessonDialog> : content}
    </>
  );
}

function MapLessonDialog({ children }: { children: ReactNode }) {
  const { copy } = useLearner();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => navigate("/learn", { replace: true });

  useLayoutEffect(() => {
    const element = dialog.current;
    if (element && !element.open) element.showModal();
    return () => element?.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      className="world-lesson-dialog"
      aria-label={protectedPage(pathname) === "result" ? copy.result : copy.lesson}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
    >
      <div className="world-lesson-dialog__content">
        <button type="button" className="world-sheet__close world-lesson-dialog__close" aria-label={copy.backToJourney} onClick={close}>
          <Icon name="close" size={21} />
        </button>
        <Suspense fallback={<p role="status">{copy.loading}</p>}>{children}</Suspense>
      </div>
    </dialog>
  );
}
