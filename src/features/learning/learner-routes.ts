export function protectedPage(pathname: string) {
  const path = pathname.replace(/\/$/, "");
  if (path === "/learn") return "journey";
  if (path === "/review") return "reviewTitle";
  if (path === "/settings") return "settings";
  if (path === "/onboarding") return "onboarding";
  if (/^\/lesson\/attempt\/[\da-f-]+\/result$/i.test(path)) return "result";
  if (/^\/lesson\/attempt\/[\da-f-]+$/i.test(path)) return "lesson";
}

export function learnerReturnPath(path: unknown) {
  return typeof path === "string" && protectedPage(path) ? path : "/learn";
}
