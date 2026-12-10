import type { Metadata } from "next";
import { cookies } from "next/headers";
import { accessTokenFromRefresh, readRanges } from "@/lib/dash/google";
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

// The tabs the scorecard sheet promises (see the setup-scorecard skill). Read columns by header name.
const RANGES = [
  "Scorecard!A1:I200",
  "Lines!A1:L50",
  "Actions!A1:H30",
  "Trends!A1:H5000",
  "Freshness!A1:E50",
  "Connections!A1:H50",
  "Run log!A1:E400",
];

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
  if (!session || !isAllowed(config, session.email) || now - session.iat > SESSION_MAX_AGE) {
    return <SignIn error={error} />;
  }

  const accessToken = await accessTokenFromRefresh(config, session.refreshToken);
  if (!accessToken) return <SignIn error="session" />;

  const result = await readRanges(accessToken, config.sheetId, RANGES);
  if (!result.ok) {
    return (
      <main className="p-10 text-center">
        Google Sheets answered with status {result.status}. Check that {session.email} can open the
        scorecard sheet. <a href="/api/dashboard/login" className="underline">Sign in again</a>
      </main>
    );
  }

  // TODO(build-private-page): render the views from result.data (Overview, one tab per line,
  // Trends, Health), keyed by ?view=. Sign-out is a <form method="post" action="/api/dashboard/logout">.
  return <pre>{JSON.stringify({ view, email: session.email, tabs: Object.keys(result.data) }, null, 2)}</pre>;
}
