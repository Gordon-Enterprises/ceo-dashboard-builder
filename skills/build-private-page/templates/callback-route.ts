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
    console.warn(`[dashboard] Google token exchange failed: ${exchange.error}`);
    return back(req, "signin_failed");
  }
  const { tokens } = exchange;
  const email = verifiedEmail(config, tokens.id_token);
  if (!email) {
    console.warn("[dashboard] Google token exchange returned no usable ID token");
    return back(req, "signin_failed");
  }
  if (!isAllowed(config, email)) return back(req, "denied");
  if (!tokens.refresh_token) return back(req, "no_refresh");

  const session: DashSession = {
    email: email.toLowerCase(),
    refreshToken: tokens.refresh_token,
    iat: Math.floor(Date.now() / 1000),
  };
  const res = back(req);
  res.cookies.set(SESSION_COOKIE, seal(config.sessionSecret, session), cookieOptions(SESSION_MAX_AGE));
  return res;
}
