import { createHash, randomBytes } from "node:crypto";
import type { Request, Response } from "express";

const cookieName = "mam_han_session";
const sessionDurationMs = 7 * 24 * 60 * 60 * 1000;

export interface Principal {
  id: string;
  displayName: string;
  /** Avatar hệ thống đã chọn; null thì hiện chữ cái đầu của tên. */
  avatarId: string | null;
  permissions: string[];
  emailVerified: boolean;
  consentGranted: boolean;
  mfaEnabled: boolean;
  mfaAuthenticated: boolean;
  mustChangePassword: boolean;
}

export interface SessionRequest extends Request {
  principal: Principal;
}

export function getSessionToken(request: Request) {
  return readCookieToken(request, cookieName);
}

export function readCookieToken(request: Request, name: string) {
  const token = request
    .get("Cookie")
    ?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${name}=`))
    ?.slice(name.length + 1);
  return token && /^[A-Za-z0-9_-]{43}$/.test(token) ? token : undefined;
}

export function sessionHash(token: string) {
  return createHash("sha256").update(token).digest();
}

export function newSession(durationMs = sessionDurationMs) {
  const token = randomBytes(32).toString("base64url");
  return { token, expiresAt: new Date(Date.now() + durationMs) };
}

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/api/v1",
  };
}

export function setSessionCookie(
  response: Response,
  token: string,
  expires: Date,
) {
  response.cookie(cookieName, token, { ...sessionCookieOptions(), expires });
}

export function clearSessionCookie(response: Response) {
  response.clearCookie(cookieName, sessionCookieOptions());
}
