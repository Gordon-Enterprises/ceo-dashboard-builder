# Code templates for build-private-page

Copy each block into the owner's project at the path in its heading, then adapt paths if the project has no `src/` folder. Every value the code needs comes from a `setting(name)` helper that you write to match how the project already reads its configuration.

## `src/lib/dash/session.ts`

```ts
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "crypto";
// `setting(name)` returns one of the settings listed in SKILL.md, or "" when it isn't set.
// Write it in src/lib/dash/server-values.ts the way this project already reads its configuration
// (step 2 of SKILL.md). This template doesn't read configuration itself.
import { setting } from "./server-values";

/**
 * Private dashboard (/dashboard): configuration and encrypted cookies.
 *
 * Only accounts in DASH_ALLOWED_EMAILS, or managed accounts of DASH_ALLOWED_DOMAINS, can sign in. Cookies are encrypted and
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
  /** Google Workspace domains whose accounts may sign in, e.g. "example.com". */
  allowedDomains: string[];
  sessionSecret: string;
  sheetId: string;
};

/** Returns null when any setting is missing, so the page can explain what to set up. */
export function dashConfig(): DashConfig | null {
  const clientId = setting("DASH_GOOGLE_CLIENT_ID");
  const clientSecret = setting("DASH_GOOGLE_CLIENT_SECRET");
  const sessionSecret = setting("DASH_SESSION_SECRET");
  const sheetId = setting("DASH_SHEET_ID");
  const list = (name: string) =>
    setting(name)
      .split(",")
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean);
  const allowedEmails = list("DASH_ALLOWED_EMAILS");
  const allowedDomains = list("DASH_ALLOWED_DOMAINS");
  if (
    !clientId ||
    !clientSecret ||
    sessionSecret.length < 32 ||
    !sheetId ||
    (!allowedEmails.length && !allowedDomains.length)
  ) {
    return null;
  }
  return { clientId, clientSecret, allowedEmails, allowedDomains, sessionSecret, sheetId };
}

/**
 * An account is allowed when its email is listed, or when Google says it is a managed account of
 * an allowed Google Workspace domain (the ID token's `hd` claim). The email's own domain is never
 * enough on its own: anyone can make a personal Google account with a work address.
 */
export function isAllowed(
  config: DashConfig,
  email: string | undefined | null,
  hostedDomain?: string | null,
): boolean {
  if (!email) return false;
  const e = email.trim().toLowerCase();
  if (config.allowedEmails.includes(e)) return true;
  const hd = (hostedDomain ?? "").trim().toLowerCase();
  return !!hd && config.allowedDomains.includes(hd) && e.endsWith("@" + hd);
}

function key(secret: string): Buffer {
  return createHash("sha256").update("dash:" + secret).digest();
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
  /** Google Workspace domain of the account, from the ID token's `hd` claim, if any. */
  hd?: string;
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
    // Browsers accept Secure cookies on http://localhost, so this can stay on in development.
    secure: true,
    sameSite: "lax" as const,
    path: "/",
    maxAge,
  };
}
```

## `src/lib/dash/google.ts`

```ts
import { createHash } from "crypto";
import type { DashConfig } from "./session";

const AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";
const TOKEN_URL = "https://oauth2.googleapis.com/token";
const SHEETS_URL = "https://sheets.googleapis.com/v4/spreadsheets";

// Read-only access to Sheets: the dashboard reads the scorecard sheet as the signed-in user,
// so no service account or stored copy of the numbers is needed.
const SCOPES = ["openid", "email", "https://www.googleapis.com/auth/spreadsheets.readonly"];

export function redirectUri(origin: string): string {
  return origin + "/api/dashboard/callback";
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
  if (config.allowedEmails.length === 1 && !config.allowedDomains.length) {
    params.set("login_hint", config.allowedEmails[0]);
  }
  // With one allowed Workspace domain, Google's account picker shows only that domain's accounts.
  // This is a convenience; the real check is isAllowed() in the callback.
  if (config.allowedDomains.length === 1) params.set("hd", config.allowedDomains[0]);
  return AUTH_URL + "?" + params.toString();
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
      typeof googleError === "string" && /^[a-z_]{1,64}$/.test(googleError) ? googleError : "http_" + res.status;
    return { ok: false, error };
  }
  return { ok: true, tokens: json };
}

/**
 * Reads the email from the ID token. The token came straight from Google's token endpoint over
 * TLS in exchange for our client secret, so (per OpenID Connect Core 3.1.3.7) its signature doesn't
 * need a separate check; we still check the audience, issuer, expiry and that the email is verified.
 */
export function verifiedEmail(
  config: DashConfig,
  idToken: string | undefined,
): { email: string; hd: string | null } | null {
  if (!idToken) return null;
  try {
    const payload = JSON.parse(Buffer.from(idToken.split(".")[1], "base64url").toString("utf8"));
    const issuerOk = payload.iss === "https://accounts.google.com" || payload.iss === "accounts.google.com";
    const audOk = payload.aud === config.clientId;
    const fresh = typeof payload.exp === "number" && payload.exp * 1000 > Date.now();
    if (!issuerOk || !audOk || !fresh || payload.email_verified !== true) return null;
    if (typeof payload.email !== "string") return null;
    return { email: payload.email, hd: typeof payload.hd === "string" ? payload.hd : null };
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
  const res = await fetch(SHEETS_URL + "/" + encodeURIComponent(sheetId) + "/values:batchGet?" + params.toString(), {
    headers: { Authorization: "Bearer " + accessToken },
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
```

## `src/app/api/dashboard/login/route.ts`

```ts
import { NextRequest, NextResponse } from "next/server";
import { authUrl } from "@/lib/dash/google";
import { STATE_COOKIE, STATE_MAX_AGE, dashConfig, cookieOptions, randomToken, seal } from "@/lib/dash/session";

export const dynamic = "force-dynamic";

/** Starts Google sign-in for the private dashboard. */
export function GET(req: NextRequest) {
  const config = dashConfig();
  if (!config) return NextResponse.redirect(new URL("/dashboard", req.url));
  const state = randomToken();
  const verifier = randomToken(48);
  const res = NextResponse.redirect(authUrl(config, req.nextUrl.origin, state, verifier));
  res.cookies.set(STATE_COOKIE, seal(config.sessionSecret, { state, verifier }), cookieOptions(STATE_MAX_AGE));
  res.headers.set("Cache-Control", "no-store");
  return res;
}
```

## `src/app/api/dashboard/callback/route.ts`

```ts
import { NextRequest, NextResponse } from "next/server";
import { exchangeCode, verifiedEmail } from "@/lib/dash/google";
import {
  SESSION_COOKIE,
  SESSION_MAX_AGE,
  STATE_COOKIE,
  type DashSession,
  type OAuthState,
  dashConfig,
  cookieOptions,
  isAllowed,
  seal,
  unseal,
} from "@/lib/dash/session";

export const dynamic = "force-dynamic";

function back(req: NextRequest, error?: string) {
  const url = new URL("/dashboard", req.url);
  if (error) url.searchParams.set("error", error);
  const res = NextResponse.redirect(url);
  res.cookies.set(STATE_COOKIE, "", { ...cookieOptions(0) });
  res.headers.set("Cache-Control", "no-store");
  return res;
}

/** Google redirects here after sign-in. Only allowed emails get a session. */
export async function GET(req: NextRequest) {
  const config = dashConfig();
  if (!config) return back(req);

  const params = req.nextUrl.searchParams;
  const saved = unseal<OAuthState>(config.sessionSecret, req.cookies.get(STATE_COOKIE)?.value);
  const code = params.get("code");
  if (params.get("error")) return back(req, "cancelled");
  if (!saved || !code || params.get("state") !== saved.state) return back(req, "expired");

  const exchange = await exchangeCode(config, req.nextUrl.origin, code, saved.verifier);
  if (!exchange.ok) {
    // Google's error code only: never the code, tokens or secrets.
    console.warn("[dashboard] Google token exchange failed: " + exchange.error);
    return back(req, "signin_failed");
  }
  const { tokens } = exchange;
  const who = verifiedEmail(config, tokens.id_token);
  if (!who) {
    console.warn("[dashboard] Google token exchange returned no usable ID token");
    return back(req, "signin_failed");
  }
  if (!isAllowed(config, who.email, who.hd)) return back(req, "denied");
  if (!tokens.refresh_token) return back(req, "no_refresh");

  const session: DashSession = {
    email: who.email.toLowerCase(),
    hd: who.hd ?? undefined,
    refreshToken: tokens.refresh_token,
    iat: Math.floor(Date.now() / 1000),
  };
  const res = back(req);
  res.cookies.set(SESSION_COOKIE, seal(config.sessionSecret, session), cookieOptions(SESSION_MAX_AGE));
  return res;
}
```

## `src/app/api/dashboard/logout/route.ts`

```ts
import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE, cookieOptions } from "@/lib/dash/session";

export const dynamic = "force-dynamic";

/** Signs out of the dashboard. POST only, from the page's sign-out button. */
export function POST(req: NextRequest) {
  const res = NextResponse.redirect(new URL("/dashboard", req.url), 303);
  res.cookies.set(SESSION_COOKIE, "", cookieOptions(0));
  res.headers.set("Cache-Control", "no-store");
  return res;
}
```

## `src/app/dashboard/page.tsx`

```tsx
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { type SheetRanges, accessTokenFromRefresh, readRanges } from "@/lib/dash/google";
import {
  SESSION_COOKIE,
  SESSION_MAX_AGE,
  type DashSession,
  dashConfig,
  isAllowed,
  unseal,
} from "@/lib/dash/session";

// Private page: never cached, never indexed, never linked from the site or the sitemap.
export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

// The columns each tab promises. This must match the tab table in the setup-scorecard skill: same
// names, same order. About is left out because no view shows it.
const HEADERS: Record<string, string[]> = {
  Scorecard: [
    "Section", "Metric", "Value", "Last period", "Change", "Status", "Note", "What it measures", "Biggest-ROI fix",
  ],
  Units: [
    "Unit", "Parent", "Revenue YTD", "Costs YTD", "Profit YTD", "Revenue 30d", "Key metric", "Key metric value",
    "Status", "Next action", "Owner", "Basis",
  ],
  Metrics: [
    "Metric", "Definition", "Unit and period", "Owner", "Source", "Frequency", "Target", "Green at", "Red at",
    "Audiences", "Status",
  ],
  Actions: ["Rank", "Action", "Unit", "Expected payoff", "Timeline", "Effort", "Why", "Owner", "Status"],
  Trends: ["Period", "Unit", "Category", "Metric", "Source system", "Value", "Source"],
  Freshness: ["Key", "Source", "Data as of", "Checked", "Note"],
  Connections: [
    "Connection", "Used for", "Status", "What's happening", "Expires", "How to fix", "Fix link", "Last checked",
  ],
  "Run log": ["Started", "Finished", "Result", "Rows written", "Problems"],
};

// Whole columns, for example "Actions!A:I", so a tab that grows never loses its newest rows.
// The last column comes from HEADERS (26 columns at most), so the two can't drift apart.
const rangeFor = (tab: string) => tab + "!A:" + String.fromCharCode(64 + HEADERS[tab].length);
const TABS = Object.keys(HEADERS);

/** Rows of a tab, header row first. Read columns by header name, never by position. */
const rowsOf = (data: SheetRanges, tab: string) => data[rangeFor(tab)] ?? [];

/** One line per tab whose row 1 lacks a promised header, so a changed sheet doesn't just look empty. */
function headerProblems(data: SheetRanges): string[] {
  return TABS.flatMap((tab) => {
    const found = (rowsOf(data, tab)[0] ?? []).map((h) => h.trim());
    const missing = HEADERS[tab].filter((h) => !found.includes(h));
    return missing.length ? [tab + ": " + missing.join(", ")] : [];
  });
}

const ERRORS: Record<string, string> = {
  denied: "That Google account isn't allowed to view this page.",
  expired: "The sign-in took too long or was started in another tab. Please try again.",
  cancelled: "Sign-in was cancelled.",
  signin_failed: "Google sign-in didn't complete. Please try again.",
  no_refresh: "Google didn't return a long-lived sign-in. Please try again.",
  session: "Your sign-in has expired. Please sign in again.",
};

function SignIn({ error }: { error?: string }) {
  return (
    <main className="max-w-md mx-auto px-4 py-20 text-center">
      <h1 className="text-2xl font-bold mb-2">Private page</h1>
      <p className="text-gray-600 mb-6">Sign in with an approved Google account to continue.</p>
      {error && ERRORS[error] && (
        <p role="alert" className="mb-6 rounded-lg bg-red-50 text-red-800 text-sm px-4 py-3">
          {ERRORS[error]}
        </p>
      )}
      {/* A plain link: sign-in is a full-page redirect to Google. */}
      <a href="/api/dashboard/login" className="inline-block bg-gray-900 text-white px-6 py-3 rounded-lg">
        Sign in with Google
      </a>
    </main>
  );
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; view?: string }>;
}) {
  const { error, view } = await searchParams;
  const config = dashConfig();
  if (!config) return <main className="p-10 text-center">This page isn&apos;t set up yet.</main>;

  const session = unseal<DashSession>(config.sessionSecret, (await cookies()).get(SESSION_COOKIE)?.value);
  const now = Math.floor(Date.now() / 1000);
  // The allow-list is checked again on every visit, so removing an email takes effect at once.
  if (!session || !isAllowed(config, session.email, session.hd) || now - session.iat > SESSION_MAX_AGE) {
    return <SignIn error={error} />;
  }

  const accessToken = await accessTokenFromRefresh(config, session.refreshToken);
  if (!accessToken) return <SignIn error="session" />;

  const result = await readRanges(accessToken, config.sheetId, TABS.map(rangeFor));
  if (!result.ok) {
    return (
      <main className="p-10 text-center">
        Google Sheets answered with status {result.status}. Check that {session.email} can open the
        scorecard sheet. <a href="/api/dashboard/login" className="underline">Sign in again</a>
      </main>
    );
  }

  const problems = headerProblems(result.data);
  return (
    <>
      {problems.length > 0 && (
        <div role="alert" className="m-4 rounded-lg bg-red-50 text-red-800 text-sm px-4 py-3">
          <p>
            Some columns are missing from the scorecard sheet, so parts of this page are blank. Put these headers
            back in row 1 of each tab, in their original order:
          </p>
          <ul className="list-disc pl-5">
            {problems.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>
      )}
      {/* TODO(build-private-page): replace the block below with the views (Overview, one tab per unit, Trends,
          Metrics, Health), keyed by ?view= and read with rowsOf(result.data, tab). Keep the notice above.
          Sign-out is a <form method="post" action="/api/dashboard/logout">. */}
      <pre>
        {JSON.stringify(
          { view, email: session.email, rows: TABS.map((tab) => [tab, rowsOf(result.data, tab).length]) },
          null,
          2,
        )}
      </pre>
    </>
  );
}
```

## `src/app/dashboard/layout.tsx (optional)`

```tsx
/**
 * Optional: if the site runs session-recording or analytics tools, mask or exclude everything
 * under /dashboard. Adjust the attribute to your tool (this one is Microsoft Clarity's).
 */
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div data-clarity-mask="true" className="contents">
      {children}
    </div>
  );
}
```
