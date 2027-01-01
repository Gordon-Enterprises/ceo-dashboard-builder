# Executive Dashboard Builder

A repeatable process, run by Claude, for giving leadership one trusted view of the business. It works for a founder with three tools and for an enterprise with many business units: the steps are the same, only the number of metrics, owners and approvals changes.

The dashboard is a Google Sheets scorecard that a scheduled Claude task refreshes from the systems you have already connected to Claude (finance, sales, CRM, marketing, product, support). Every number has a written definition, an owner and one source of truth. A weekly review turns it into the summary your leadership meeting reads, and an optional private web page shows it behind your company sign-in.

## The process

| Step | Skill | Output |
| --- | --- | --- |
| 1. Plan | `plan-rollout` | A rollout plan: sponsor, audiences, units, a metric catalog with definitions and owners, sources and access approvals, pilot criteria, operating rhythm and governance |
| 2. Build | `setup-scorecard` | The scorecard spreadsheet: Scorecard, Units, Metrics, Actions, Trends, Freshness, Connections, Run log and About tabs |
| 3. Verify | `refresh-scorecard` | A first refresh that each metric owner checks against their own system |
| 4. Automate | `schedule-refresh` | A scheduled task that refreshes the scorecard before the working day |
| 5. Review | `leadership-review` | The weekly or monthly leadership summary: what moved, what's off track and who owns it, decisions needed, actions |
| 6. Publish (optional) | `build-private-page` | A private `/dashboard` page on your Next.js site, limited to listed accounts or your Google Workspace domain |

## Commands

| Command | What it does |
| --- | --- |
| `/rollout-plan` | Runs the rollout planning process for your organization |
| `/scorecard-setup` | Creates the scorecard spreadsheet |
| `/scorecard-refresh` | Refreshes now and summarizes what changed |
| `/scorecard-schedule` | Schedules the daily refresh (and the weekly review) |
| `/weekly-review` | Writes the leadership review for a week or month |
| `/scorecard-rule` | Adds an approved rule to the About tab |
| `/scorecard-metric` | Proposes a new metric for the catalog |
| `/scorecard-health` | Reports stale sources, failing connectors and failed refreshes |

After the pilot, the operating rhythm is: a daily refresh checked by the operator, a weekly review before the leadership meeting, a monthly check of definitions and targets by metric owners, and a quarterly review of which metrics still matter, led by the sponsor.

## Built for how organizations already work

- **Definitions before numbers.** The Metrics tab is the catalog: definition, unit and period, owner, source of truth, target and thresholds. The refresh reports only approved metrics.
- **Change control without code.** Rules live in the About tab, one per row, with the date and approver. Changing how a number is calculated means adding an approved rule, not editing a prompt or a scheduled task.
- **Least access.** The refresh reads your systems through the connectors your organization has approved and writes to one spreadsheet. Sharing that spreadsheet with an existing Google group keeps access inside your normal request process.
- **An audit trail.** Every refresh is recorded in the Run log with its problems; every rule change is recorded in About.
- **Honest gaps.** When a source fails, the scorecard keeps the last value, marks it stale with the reason, and flags the owner. It never estimates.
- **Totals only.** The scorecard never holds names, emails or records about individual employees or customers.

## What you need

- A paid Claude plan with connectors and scheduled tasks.
- The Google Drive connector, to find the scorecard spreadsheet.
- The Google Sheets connector, to read and write it. Google Drive alone isn't enough: it can find or create a file, but it can't edit cells. Setup and refresh check for this first and stop if it's missing.
- Connectors for the systems that hold your metrics. Systems without one can feed the scorecard through an export they already make into a spreadsheet.
- For `build-private-page` only: a Next.js (App Router) site, and a Google Cloud OAuth client (or your identity provider; see that skill).

## Example prompts

1. "Plan a leadership dashboard rollout for our company: three business units, a weekly exec meeting on Mondays, and finance in NetSuite."
2. "Set up an executive scorecard from this rollout plan."
3. "Refresh the scorecard and tell me what changed since yesterday."
4. "Schedule the scorecard refresh for 6:30 AM on weekdays, Eastern time."
5. "Write this week's leadership review from the scorecard and draft it as an email to the exec team."
6. "Add a rule, approved by our CFO: revenue is reported net of refunds in the month the refund happens."
7. "Add a private dashboard page to this Next.js site for everyone in our Google Workspace domain."

## Data handling

- The plugin contains instructions and code templates only. It runs no server of its own and sends nothing to Gordon Enterprises or anyone else.
- Claude reads your systems only through the connectors you have added, and writes only to the scorecard spreadsheet (and, for `leadership-review`, to the document, draft or message you ask for).
- The scorecard holds totals and counts only; the skills tell Claude never to write personal data about employees or customers into it.
- The optional private page runs on your own hosting, uses Google's read-only Sheets permission, and keeps the sign-in in an encrypted cookie. It has no database.

## Troubleshooting

- **The refresh didn't run:** open the scheduled task's last run. If it stopped to ask for permission, allow the Google Sheets read and write tools and the read tools of your data connectors for that task.
- **Setup or the refresh says it can't edit the scorecard:** add the Google Sheets connector in Claude's connector settings and, for a scheduled refresh, add it to the scheduled task too. Then run it again. Keep the same spreadsheet: a new one would have a different ID, so the scheduled task and the private page would no longer match it.
- **A number looks wrong:** check its definition in Metrics, its row in Freshness ("Data as of") and the Run log's Problems column. Then ask the metric owner to approve a rule in About.
- **A connector shows Red in Connections:** reconnect it in Claude's connector settings; the next refresh turns it green.
- **Page sign-in says the account isn't allowed:** check `DASH_ALLOWED_EMAILS` or `DASH_ALLOWED_DOMAINS`, and that the account is a managed account of that Workspace domain.
- **Page sign-in fails with `redirect_uri_mismatch`:** the callback URL in Google Cloud must match `https://<your-domain>/api/dashboard/callback` exactly.

## Support

Questions or security reports: rich@gordonholdingsco.com · Privacy policy: https://www.gordon.enterprises/privacy

This plugin is published by Gordon Enterprises, which also helps organizations plan and implement it, including connecting their systems to Claude: https://www.gordon.enterprises/consulting

## License

MIT. See `LICENSE`.
