import { copyFileSync, mkdirSync } from "node:fs";

// Copy the SPA shell for known paths on servers that resolve directory indexes.
for (const route of [
  "showcase",
  "login",
  "register",
  "trial",
  "learn",
  "review",
  "settings",
  "onboarding",
  "account",
  "placement",
  "forgot-password",
  "reset-password",
  "verify-email",
  "data-notice",
]) {
  mkdirSync(`dist/${route}`, { recursive: true });
  copyFileSync("dist/index.html", `dist/${route}/index.html`);
}
