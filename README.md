# CEO Dashboard Builder

Turn the numbers scattered across your sales, bookkeeping, email, social and ad tools into one scorecard that Claude keeps up to date every morning.

This plugin gives Claude four skills:

| Skill | What it does | Where it runs |
| --- | --- | --- |
| `setup-scorecard` | Interviews you about your business lines and goals, then creates a Google Sheet scorecard with fixed tabs (Scorecard, Lines, Actions, Trends, Freshness, Connections, Run log, About) and starter rules. | Chat, Cowork, Claude Code |
| `refresh-scorecard` | Pulls the latest numbers through your connectors, checks them against each other, and rewrites the scorecard. Follows the rules in the sheet's About tab. | Chat, Cowork, scheduled tasks |
| `schedule-refresh` | Sets up a daily scheduled task that runs `refresh-scorecard` before you start work. | Chat, Cowork |
| `build-private-page` | Adds a private `/dashboard` page to your Next.js site with Google sign-in limited to the emails you list. It reads the sheet as the signed-in person and stores nothing. | Claude Code |

## What you need

- A paid Claude plan with connectors and scheduled tasks.
- The **Google Drive** connector (to create and write the scorecard sheet).
- Connectors for the tools you want on the scorecard, for example Stripe, Shopify, Gumroad, your email platform, an analytics aggregator for social and ads, or a bookkeeping sheet in Google Drive.
- Only for `build-private-page`: a Next.js (App Router) site and a Google Cloud project for sign-in.

## Example prompts

1. "Set up a CEO scorecard for my business. I run a Shopify store, a Gumroad shop and a consulting service."
2. "Refresh my scorecard now and tell me what changed since yesterday."
3. "Schedule my scorecard refresh for 6:30 AM every weekday."
4. "Add a private dashboard page to this Next.js site that only my partner and I can sign in to."
5. "Add a rule to my scorecard: refunds are subtracted from revenue in the month they happen."

## How it works

The sheet is the contract. Claude writes it, and your page (if you build one) reads it. Tab names and column order are fixed once and never changed. Rules live in the sheet's **About** tab, one plain-English rule per row, and every refresh reads them first, so you change behaviour by adding a row instead of rewriting a prompt or a scheduled task.

When a source fails, the refresh keeps yesterday's value, marks it stale in the **Freshness** tab and says why in the **Run log**. It never estimates a missing number.

## Data handling

- The plugin contains instructions and code templates only. It runs no server of its own and sends nothing to Gordon Enterprises or anyone else.
- Claude reads your tools only through the connectors you have added, and writes only to the one scorecard sheet it creates.
- The scorecard holds totals only. The skills tell Claude never to write customer names, emails or other personal data into it.
- The optional private page runs on your own hosting, uses Google's read-only Sheets permission, and keeps the sign-in in an encrypted cookie. It has no database.

## Troubleshooting

- **The refresh didn't run:** open the scheduled task's last run. If it stopped to ask for permission, allow the Google Drive write tool and the read tools of your data connectors for that task.
- **A number looks wrong:** check its row in Freshness ("Data as of") and the Run log's Problems column, then add a rule to the About tab.
- **A connector shows Red in Connections:** reconnect it in Claude's connector settings; the next refresh turns it green.
- **Page sign-in fails with `redirect_uri_mismatch`:** the callback URL in Google Cloud must match `https://<your-domain>/api/dashboard/callback` exactly.

## Support

Questions or security reports: rich@gordonholdingsco.com · Privacy policy: https://www.gordon.enterprises/privacy

## License

MIT. See `LICENSE`.
