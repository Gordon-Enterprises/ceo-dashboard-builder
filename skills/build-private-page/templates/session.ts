import { createCipheriv, createDecipheriv, createHash, randomBytes } from "crypto";

/**
 * Private dashboard (/dashboard): configuration and encrypted cookies.
 *
 * Only Google accounts listed in DASH_ALLOWED_EMAILS can sign in. Cookies are encrypted and
 * authenticated with AES-256-GCM using a key derived from DASH_SESSION_SECRET, so their contents
 * (including the Google refresh token) can't be read or changed in the browser.
 */

export const SESSION_COOKIE = "dash_session";
export const STATE_COOKIE = "dash_oauth";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 30; // 30 days
export const STATE_MAX_AGE = 60 * 10; // 10 minutes to finish signing in

export type DashConfig = {
  clientId: string;
  clientSecret: string;
  allowedEmails: string[];
  sessionSecret: string;
  sheetId: string;
};

/** Returns null when any setting is missing, so the page can explain what to set up. */
export function dashConfig(): DashConfig | null {
  const clientId = process.env.DASH_GOOGLE_CLIENT_ID ?? "";
  const clientSecret = process.env.DASH_GOOGLE_CLIENT_SECRET ?? "";
  const sessionSecret = process.env.DASH_SESSION_SECRET ?? "";
  const sheetId = process.env.DASH_SHEET_ID ?? "";
  const allowedEmails = (process.env.DASH_ALLOWED_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  if (!clientId || !clientSecret || sessionSecret.length < 32 || !sheetId || !allowedEmails.length) {
    return null;
  }
  return { clientId, clientSecret, allowedEmails, sessionSecret, sheetId };
}

export function isAllowed(config: DashConfig, email: string | undefined | null): boolean {
  return !!email && config.allowedEmails.includes(email.trim().toLowerCase());
}

function key(secret: string): Buffer {
  return createHash("sha256").update(`dash:${secret}`).digest();
}

export function seal(secret: string, data: unknown): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key(secret), iv);
  const body = Buffer.concat([cipher.update(JSON.stringify(data), "utf8"), cipher.final()]);
  return [iv, cipher.getAuthTag(), body].map((b) => b.toString("base64url")).join(".");
}

export function unseal<T>(secret: string, token: string | undefined): T | null {
  if (!token) return null;
  try {
    const [iv, tag, body] = token.split(".").map((p) => Buffer.from(p, "base64url"));
    if (!iv || !tag || !body || iv.length !== 12 || tag.length !== 16) return null;
    const decipher = createDecipheriv("aes-256-gcm", key(secret), iv);
    decipher.setAuthTag(tag);
    const text = Buffer.concat([decipher.update(body), decipher.final()]).toString("utf8");
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

export type DashSession = {
  email: string;
  refreshToken: string;
  /** Unix seconds when the session was created. */
  iat: number;
};

export type OAuthState = { state: string; verifier: string };

export function randomToken(bytes = 32): string {
  return randomBytes(bytes).toString("base64url");
}

export function cookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge,
  };
}
