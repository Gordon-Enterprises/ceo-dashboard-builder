---
name: setup-scorecard
description: Create a CEO scorecard Google Sheet for a small business (Scorecard, Lines, Actions, Trends, Freshness, Connections, Run log, About tabs) after a short interview about its business lines, goals and data sources. Use when someone asks to set up a CEO dashboard, business scorecard or KPI sheet that Claude keeps updated.
---

# Set up the CEO scorecard

You are creating the data layer of a private CEO dashboard: one Google Sheet that a daily Claude task refreshes. Get it right once, because the tab names and column order become a contract that the refresh and any web page depend on.

## 1. Interview (keep it short)

Ask only what you can't find out yourself, in one message:

1. **Companies and business lines.** Each product, store, service or brand that earns or spends money separately. These become rows in the Lines tab.
2. **The goal.** Growth (followers, list size), profit, or cash. The first Scorecard rows follow the goal.
3. **Where the numbers live.** Sales platforms, bank or bookkeeping sheet, email platform, social and ad accounts. Then check which of these have a connector available in this session, and list the ones that don't.
4. **Who may see it.** Names only; emails are needed later, and only for the private page.

Don't ask for passwords, API keys or account numbers. Connectors handle access.

## 2. Create the sheet

Use the Google Drive connector to create a spreadsheet named "<Company> Scorecard". Create these tabs in this order, with these exact headers in row 1:

| Tab | Row 1 headers |
| --- | --- |
| Scorecard | Section, Metric, Value, Last period, Change, Status, Note, What it measures, Biggest-ROI fix |
| Lines | Company, Line, Revenue YTD, Costs YTD, Profit YTD, Revenue 30d, Followers, List size, Status, Next action, Owner, Revenue basis |
| Actions | Rank, Action, Line, Expected payoff, Timeline, Effort, Why, Status |
| Trends | Period, Company, Line, Category, Metric, Platform, Value, Source |
| Freshness | Key, Source, Data as of, Checked, Note |
| Connections | Connection, Used for, Status, What's happening, Expires, How to fix, Fix link, Last checked |
| Run log | Started, Finished, Result, Rows written, Problems |
| About | Rule |

Fill in:

- **Lines:** one row per business line from the interview (Company, Line, Owner). Leave numbers empty.
- **Freshness:** one row per data source (Key = short slug such as `stripe`, Source = the tool's name).
- **Connections:** one row per connector the refresh will use.
- **About:** the starter rules below, one per row in column A, adapted to the interview.

### Starter rules for the About tab

1. This sheet is written by a scheduled Claude task. Never rename tabs or move columns.
2. Companies: <list>. Lines: the Lines tab, column B. Never add or remove lines unless the owner asks.
3. Revenue by line = platform sales this calendar year (<platforms>). Use bank deposits only where a line has no platform. Never count a platform sale and its payout both.
4. Costs come from <source>. Read it only; never edit it.
5. Followers and list size: snapshot today's number and upsert this month's row in Trends.
6. Actions: the 5 highest-payoff next steps, each with an expected payoff (dollars or followers) and a timeline.
7. If a source fails, keep yesterday's value, mark its Freshness row "stale" with the reason, and record it in Run log. Never estimate.
8. Never write customer names, emails or other personal data into this sheet. Totals only.
9. Goal: <growth | profit | cash>. The first Scorecard rows show progress toward it.

## 3. Finish

- Write values, never formulas, in these tabs.
- Share nothing. The sheet stays private to the owner until they choose otherwise.
- Tell the owner: the sheet's link, which sources are connected, which are missing (and how to add them in Claude's connector settings), and that the next step is the `refresh-scorecard` skill for a first run, then `schedule-refresh`.
- Record the sheet ID in your reply so the scheduled task can use it.
