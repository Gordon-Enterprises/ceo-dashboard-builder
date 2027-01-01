---
name: setup-scorecard
description: Create an executive scorecard Google Sheet for any organization - Scorecard, Units, Metrics (catalog with definitions and owners), Actions, Trends, Freshness, Connections, Run log and About tabs - from a rollout plan or a short interview. Use when someone asks to set up a CEO or leadership dashboard, business scorecard or KPI sheet that Claude keeps updated.
---

# Set up the executive scorecard

You are creating the data layer of a leadership dashboard: one Google Sheet that a scheduled Claude task refreshes. The tab names and column order become a contract that the refresh, the weekly review and any web page depend on, so get them right once.

## Before you start: check that you can edit cells

Setup needs two connectors: **Google Drive** to find files, and **Google Sheets** to read and write the scorecard. The Google Drive connector can create a file but can't add tabs or edit cells.

Look through the tools available in this session, including any you have to search for or load, for one that sets cell values in an existing spreadsheet and one that adds tabs to it. Judge by what each tool says it does, because names can change. At the time of writing the Google Sheets connector calls them `update_values` and `update_spreadsheet`. Don't test by writing to a file.

If either is missing, stop here. Don't create a spreadsheet, and don't offer a CSV, a document or any other file in its place. Tell the requester:

> I can't set up the scorecard yet, because I have no tool that can edit cells in a Google Sheet. Add the **Google Sheets** connector in Claude's connector settings (Google Drive alone can't edit cells), then run the setup again. I haven't created anything.

## 1. Gather the inputs

If a rollout plan from `plan-rollout` exists, use it. Otherwise ask, in one message, only what you can't find yourself:

1. **Units**: how the organization is cut (business units, departments, products, regions, brands or entities), and which unit each rolls up to, if any.
2. **Metrics**: the numbers leadership needs, each with a definition, an owner, a source of truth and a target. For a small business with no catalog yet, propose one from its units and goal and ask the owner to confirm it.
3. **Goal**: growth, profit, cash or retention. The first Scorecard rows track it.
4. **Sources**: the systems that hold the numbers. Check which have a connector available in this session, and list the ones that don't.

Don't ask for passwords, API keys or account numbers. Connectors handle access.

For an organization with more than a handful of people or more than one team using the dashboard, recommend running `plan-rollout` first.

## 2. Create the sheet

First use the Google Drive connector to look for a spreadsheet already named "<Organization> Scorecard". If there is one, ask the requester whether to finish setting up that one, and never clear or overwrite what's in it without their agreement.

Otherwise create one blank Google Sheets spreadsheet with that name. If the Google Sheets connector has no tool that creates a file, create the blank file with the Google Drive connector. Note its ID: everything from here on goes into this one file. If a later step fails, fix it in the same file, or stop and say what's missing. Never create a second spreadsheet, because the ID would change.

With the Google Sheets connector, create these tabs in this order (rename the blank file's first tab to Scorecard), with these exact headers in row 1:

| Tab | Row 1 headers |
| --- | --- |
| Scorecard | Section, Metric, Value, Last period, Change, Status, Note, What it measures, Biggest-ROI fix |
| Units | Unit, Parent, Revenue YTD, Costs YTD, Profit YTD, Revenue 30d, Key metric, Key metric value, Status, Next action, Owner, Basis |
| Metrics | Metric, Definition, Unit and period, Owner, Source, Frequency, Target, Green at, Red at, Audiences, Status |
| Actions | Rank, Action, Unit, Expected payoff, Timeline, Effort, Why, Owner, Status |
| Trends | Period, Unit, Category, Metric, Source system, Value, Source |
| Freshness | Key, Source, Data as of, Checked, Note |
| Connections | Connection, Used for, Status, What's happening, Expires, How to fix, Fix link, Last checked |
| Run log | Started, Finished, Result, Rows written, Problems |
| About | Rule, Added, Approved by |

Read the tab names and row 1 of every tab back with the Google Sheets connector, and correct any that differ from the table.

Fill in:

- **Units**: one row per unit (Unit, Parent, Owner). Leave numbers empty.
- **Metrics**: one row per agreed metric. Status = `active`, or `proposed` for any metric without an owner.
- **Freshness**: one row per source system (Key = a short slug such as `crm`).
- **Connections**: one row per connector the refresh will use.
- **About**: the starter rules below, adapted, with today's date and the sponsor or owner as approver.

### Starter rules for the About tab

1. This sheet is written by a scheduled Claude task. Never rename tabs or move columns.
2. Units: the Units tab, column A. Never add or remove units unless an approved rule says so.
3. Every number follows its definition and source in the Metrics tab. Only `active` metrics are reported.
4. One source of truth per metric. Where a second system holds the same number, compare them and record any gap in Run log; never add them together.
5. Costs and finance figures come from <finance source>. Read only; never edit it.
6. Snapshot point-in-time numbers (headcount, followers, pipeline, cash) daily and upsert this month's row in Trends.
7. Actions: the 5 highest-payoff next steps, each with an expected payoff, a timeline and an owner.
8. If a source fails, keep the last value, mark its Freshness row `stale` with the reason, and record it in Run log. Never estimate.
9. Never write names, emails or other personal data about employees or customers into this sheet. Totals and counts only.
10. Goal: <growth | profit | cash | retention>. The first Scorecard rows show progress toward it.
11. Rule changes are added as new rows with the date and approver. Old rules are replaced only by a newer rule that says so.

## 3. Finish

- Write values, never formulas, in these tabs.
- Share the sheet with no one yet. Access follows the rollout plan, or the owner decides.
- Tell the requester: the sheet's link and ID, which sources are connected, which are missing (and how to add them in Claude's connector settings), which metrics are still `proposed`, and the next step: a first `refresh-scorecard` run checked by each metric owner, then `schedule-refresh`.
