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
