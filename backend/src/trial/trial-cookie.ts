import type { Request, Response } from "express";
import { readCookieToken, sessionCookieOptions } from "../identity/session";

const trialCookie = "mam_han_trial";
export const trialDurationMs = 24 * 60 * 60 * 1_000;

export function getTrialToken(request: Request) {
  return readCookieToken(request, trialCookie);
}

export function setTrialCookie(response: Response, token: string, expires: Date) {
  response.cookie(trialCookie, token, { ...sessionCookieOptions(), expires });
}
