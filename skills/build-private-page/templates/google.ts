import { createHash } from "crypto";
import type { DashConfig } from "./session";

const AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";
const TOKEN_URL = "https://oauth2.googleapis.com/token";
const SHEETS_URL = "https://sheets.googleapis.com/v4/spreadsheets";

// Read-only access to Sheets: the dashboard reads the scorecard sheet as the signed-in user,
// so no service account or stored copy of the numbers is needed.
const SCOPES = ["openid", "email", "https://www.googleapis.com/auth/spreadsheets.readonly"];

export function redirectUri(origin: string): string {
  return `${origin}/api/dashboard/callback`;
}

export function authUrl(config: DashConfig, origin: string, state: string, verifier: string): string {
  const challenge = createHash("sha256").update(verifier).digest("base64url");
  const params = new URLSearchParams({
    client_id: config.clientId,
    redirect_uri: redirectUri(origin),
    response_type: "code",
    scope: SCOPES.join(" "),
    state,
    code_challenge: challenge,
    code_challenge_method: "S256",
    access_type: "offline",
    prompt: "consent select_account",
    include_granted_scopes: "false",
  });
  if (config.allowedEmails.length === 1) params.set("login_hint", config.allowedEmails[0]);
  return `${AUTH_URL}?${params}`;
}

type TokenResponse = {
  access_token?: string;
  refresh_token?: string;
  id_token?: string;
  expires_in?: number;
  error?: string;
};

/**
 * `error` is Google's OAuth error code (e.g. "invalid_grant"), or "network" / "bad_response" when
 * Google couldn't be reached in 10 seconds or didn't reply with JSON. It is safe to log; tokens never are.
 */
export type ExchangeResult = { ok: true; tokens: TokenResponse } | { ok: false; error: string };

export async function exchangeCode(
  config: DashConfig,
  origin: string,
  code: string,
  verifier: string,
): Promise<ExchangeResult> {
  let res: Response;
  try {
    res = await fetch(TOKEN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: config.clientId,
        client_secret: config.clientSecret,
        redirect_uri: redirectUri(origin),
        grant_type: "authorization_code",
        code_verifier: verifier,
      }),
      cache: "no-store",
      // A hung request would otherwise run until the function times out.
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    return { ok: false, error: "network" };
  }
  let json: TokenResponse;
  try {
    json = ((await res.json()) ?? {}) as TokenResponse;
  } catch {
    return { ok: false, error: "bad_response" };
  }
  if (!res.ok || json.error) {
    // Only keep a plain OAuth error code, so nothing unexpected ends up in the logs.
    const googleError = json.error;
    const error =
      typeof googleError === "string" && /^[a-z_]{1,64}$/.test(googleError) ? googleError : `http_${res.status}`;
    return { ok: false, error };
  }
  return { ok: true, tokens: json };
}

/**
 * Reads the email from the ID token. The token came straight from Google's token endpoint over
 * TLS in exchange for our client secret, so (per OpenID Connect Core 3.1.3.7) its signature doesn't
 * need a separate check; we still check the audience, issuer, expiry and that the email is verified.
 */
export function verifiedEmail(config: DashConfig, idToken: string | undefined): string | null {
  if (!idToken) return null;
  try {
    const payload = JSON.parse(Buffer.from(idToken.split(".")[1], "base64url").toString("utf8"));
    const issuerOk = payload.iss === "https://accounts.google.com" || payload.iss === "accounts.google.com";
    const audOk = payload.aud === config.clientId;
    const fresh = typeof payload.exp === "number" && payload.exp * 1000 > Date.now();
    if (!issuerOk || !audOk || !fresh || payload.email_verified !== true) return null;
    return typeof payload.email === "string" ? payload.email : null;
  } catch {
    return null;
  }
}

export async function accessTokenFromRefresh(
  config: Pick<DashConfig, "clientId" | "clientSecret">,
  refreshToken: string,
): Promise<string | null> {
  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: config.clientId,
      client_secret: config.clientSecret,
      refresh_token: refreshToken,
      grant_type: "refresh_token",
    }),
    cache: "no-store",
  });
  if (!res.ok) return null;
  const json = (await res.json()) as TokenResponse;
  return json.access_token ?? null;
}

export type SheetRanges = Record<string, string[][]>;

export async function readRanges(
  accessToken: string,
  sheetId: string,
  ranges: string[],
): Promise<{ ok: true; data: SheetRanges } | { ok: false; status: number }> {
  const params = new URLSearchParams({ valueRenderOption: "FORMATTED_VALUE" });
  ranges.forEach((r) => params.append("ranges", r));
  const res = await fetch(`${SHEETS_URL}/${encodeURIComponent(sheetId)}/values:batchGet?${params}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: "no-store",
  });
  if (!res.ok) return { ok: false, status: res.status };
  const json = (await res.json()) as { valueRanges?: { values?: string[][] }[] };
  const data: SheetRanges = {};
  ranges.forEach((r, i) => {
    data[r] = json.valueRanges?.[i]?.values ?? [];
  });
  return { ok: true, data };
}
