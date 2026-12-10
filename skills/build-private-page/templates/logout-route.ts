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
