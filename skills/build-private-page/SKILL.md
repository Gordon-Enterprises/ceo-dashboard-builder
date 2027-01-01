---
name: build-private-page
description: Add a private /dashboard page to a Next.js App Router site that shows an executive scorecard Google Sheet, behind Google sign-in limited to listed emails or the organization's Google Workspace domains, reading the sheet read-only as the signed-in person with no database. Use in Claude Code when someone asks for a private dashboard page, owner-only page or Google sign-in for their scorecard.
---

# Build the private dashboard page

This adds `/dashboard` to the owner's Next.js (App Router, TypeScript) site. It reads the scorecard sheet that `setup-scorecard` created. Copy the code from `references/templates.md` in this skill's folder, then build the views.

## How it works (explain this to the owner before you start)

- Sign-in is Google OAuth with PKCE. Scopes: `openid`, `email`, `https://www.googleapis.com/auth/spreadsheets.readonly`.
- Only verified accounts get a session: emails listed in `DASH_ALLOWED_EMAILS`, or managed accounts of a Google Workspace domain in `DASH_ALLOWED_DOMAINS` (checked with Google's `hd` claim, never the email's spelling alone). The check runs again on every page load.
- Who sees the numbers is still decided by the spreadsheet's own sharing, so the organization's existing Google groups and access requests keep working.
- The Google refresh token lives in an AES-256-GCM encrypted, HttpOnly cookie. No database, no stored copy of the numbers.
- The sheet is read as the signed-in person, so Google's sharing settings stay the single source of who can see what.
- The page is `noindex`, `force-dynamic`, and never linked from the site or sitemap.

## Choose the sign-in first

- **Google Workspace organizations:** use this skill as written, with `DASH_ALLOWED_DOMAINS` set to the company domain and the OAuth app set to Internal.
- **Organizations on Microsoft Entra ID, Okta or another identity provider:** the sign-in pattern is the same (OpenID Connect with PKCE, an allow-list checked on every visit, an encrypted session cookie), but the provider differs. Either adapt the login and callback to the provider's OpenID Connect endpoints and claims (for example a tenant or group claim instead of `hd`), or put `/dashboard` behind the single sign-on the organization already uses for internal apps, such as its hosting platform's SSO protection or an identity-aware proxy. The page still needs read access to the sheet, so keep a Google sign-in step for that, or ask the organization's IT team which approach its policy allows.
- **Small teams without either:** list individual emails in `DASH_ALLOWED_EMAILS`.

## Steps

1. **Check the project.** Confirm Next.js App Router and TypeScript, the `@/` import alias, and that `/dashboard` and `/api/dashboard` are free. If not, adapt the paths and tell the owner.
2. **Copy the templates** from `references/templates.md` (one section per file):

   | Section | Destination |
   | --- | --- |
   | session.ts section | `src/lib/dash/session.ts` |
   | google.ts section | `src/lib/dash/google.ts` |
   | login-route.ts section | `src/app/api/dashboard/login/route.ts` |
   | callback-route.ts section | `src/app/api/dashboard/callback/route.ts` |
   | logout-route.ts section | `src/app/api/dashboard/logout/route.ts` |
   | page.tsx section | `src/app/dashboard/page.tsx` |
   | layout.tsx section | `src/app/dashboard/layout.tsx` (only if the site runs session recording) |

   Drop the `src/` prefix if the project doesn't use one.
   Then add `src/lib/dash/server-values.ts`, exporting `setting(name: string): string`, which returns the named setting (`DASH_GOOGLE_CLIENT_ID`, `DASH_GOOGLE_CLIENT_SECRET`, `DASH_SESSION_SECRET`, `DASH_SHEET_ID`, `DASH_ALLOWED_EMAILS`, `DASH_ALLOWED_DOMAINS`) or `""`. Follow the project's existing pattern for server-side configuration (for example a config module or the framework's server-only settings), keep it server-only, and never give it a default value for a secret.
3. **Build the views** in `src/app/dashboard/Dashboard.tsx`, replacing the TODO in `page.tsx`:
   - `?view=overview` (default): headline tiles from Scorecard (Value, Change, Status colour), then the top 3 Actions with payoff and timeline.
   - `?view=<unit-slug>`: one tab per Units row with the same layout filtered to that unit.
   - `?view=trends`: one line chart per Metric from Trends.
   - `?view=metrics`: the Metrics tab as a glossary (definition, owner, source, target), so every reader sees what each number means.
   - `?view=health`: one row per Connections entry coloured by Status, with How to fix and Fix link.
   - Under every card, "Data as of" from Freshness.
   - Read columns by header name (ignoring spaces around it), never by position; show "–" for empty cells.
   - Keep the notice in `page.tsx` that lists missing headers. A missing column must say so, not just show "–".
   - Keep `HEADERS` in `page.tsx` the same as the tab table in the `setup-scorecard` skill. The page reads whole columns from it, so don't add row limits.
   - Server-rendered, mobile first, using the project's existing styling. Add a chart library only if the project has none.
4. **Exclude `/dashboard`** from the sitemap, from `robots` allow rules, and from analytics or session recording.
5. **Add unit tests** for the sheet parsing and for `isAllowed`, `seal` and `unseal` using the project's test runner.
6. **Run** the type check, lint and tests.

## What the owner has to do (list these at the end, in order)

1. Google Cloud Console: create a project, enable the Google Sheets API.
2. OAuth consent screen: **Internal** on Google Workspace. On a personal Gmail account it must be **External**; add themselves as a test user. In Testing status Google ends sign-ins after 7 days, so either sign in weekly or set the app to In production and accept the "unverified app" screen for their own use.
3. Create a Web application OAuth client with the redirect URI `https://<their-domain>/api/dashboard/callback` (and `http://localhost:3000/api/dashboard/callback` for local testing).
4. Set these settings in their hosting provider's dashboard. Never put values in code or chat:
   - `DASH_GOOGLE_CLIENT_ID`, `DASH_GOOGLE_CLIENT_SECRET`
   - `DASH_SESSION_SECRET`: at least 32 random characters, for example from a password manager's random password generator
   - `DASH_SHEET_ID`: the scorecard sheet's ID
   - `DASH_ALLOWED_EMAILS`: comma-separated individual accounts, and/or
   - `DASH_ALLOWED_DOMAINS`: comma-separated Google Workspace domains, for example `example.com`
5. Share the scorecard sheet as Viewer with each allowed person or, better, with a Google group the organization already manages.
6. Deploy, open `/dashboard`, and sign in.

## Never

- Never ask the owner to paste secrets into the conversation.
- Never widen the Google scope beyond read-only Sheets.
- Never add a service account or store sheet data server-side.
- Never link the page from public navigation.
