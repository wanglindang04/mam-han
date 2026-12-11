export function protectedPage(pathname: string) {
  const path = pathname.replace(/\/$/, "");
  if (path === "/learn") return "journey";
  if (path === "/review") return "reviewTitle";
  if (path === "/settings") return "settings";
  if (path === "/account") return "account";
  if (path === "/placement") return "placement";
  if (path === "/onboarding") return "onboarding";
  if (/^\/lesson\/attempt\/[\da-f-]+\/result$/i.test(path)) return "result";
  if (/^\/lesson\/attempt\/[\da-f-]+$/i.test(path)) return "lesson";
}

export function learnerReturnPath(path: unknown) {
  if (
    typeof path === "string" &&
    /^\/admin(?:\/[a-zA-Z0-9-]+)*(?:\?[^#\\]*)?$/.test(path)
  )
    return path;
  return typeof path === "string" && protectedPage(path) ? path : "/learn";
}

export function isJourneyAttempt(pathname: string, state: unknown) {
  const page = protectedPage(pathname);
  return (
    (page === "lesson" || page === "result") &&
    typeof state === "object" &&
    state !== null &&
    "fromJourney" in state &&
    state.fromJourney === true
  );
}
