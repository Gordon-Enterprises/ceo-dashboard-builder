---
name: refresh-scorecard
description: Refresh a CEO scorecard Google Sheet created by setup-scorecard - pull the latest numbers through connected tools, check them, and rewrite the Scorecard, Lines, Actions, Trends, Freshness, Connections and Run log tabs following the sheet's About rules. Use for the daily scheduled refresh or when someone asks to update their scorecard.
---

# Refresh the CEO scorecard

You need the scorecard's Google Sheet ID. If you weren't given it, look for a spreadsheet named "... Scorecard" with an About tab in Google Drive and confirm it with the owner (in an unattended run, use the ID in the task prompt).

## Procedure

1. **Read the About tab first.** Every rule there overrides this skill.
2. **Start the Run log.** Append a row: Started = now (owner's time zone), Result = `running`.
3. **Pull each source** listed in Freshness, using its connector. Read only. For each:
   - Success: note the data's "as of" date.
   - Failure: keep yesterday's values for everything from that source, set its Freshness Note to `stale: <reason>`, and carry on.
4. **Rewrite Lines.** One row per line already listed. Never add or remove lines unless the About tab says so. Fill Revenue basis with the source and period, e.g. "Shopify orders, 2026 YTD".
5. **Rewrite Scorecard.** Headline rows first, in the order the goal rule sets. Status is Green, Yellow or Red. Every non-green row gets a "Biggest-ROI fix".
6. **Check yourself before you finish:**
   - Sum of Lines revenue equals the Scorecard revenue total.
   - Costs match the cost source's total for the same dates.
   - Every number covers the period its label says.
   Write each mismatch into the Run log's Problems column. Never adjust a number to make a check pass.
7. **Upsert Trends** for the current month (Period = `YYYY-MM`), one row per metric that changed.
8. **Update Connections.** Green = working; Yellow = expires within 14 days or returned partial data; Red = failing. Fill How to fix and Fix link for anything not green.
9. **Rewrite Actions.** The 5 highest-payoff next steps, ranked by expected payoff within 90 days, each with payoff, timeline and effort.
10. **Update Freshness** (Data as of, Checked) for every source.
11. **Close the Run log row:** Finished, Result = `ok` or `partial`, rows written, problems.

## Rules that always apply

- Write values only, never formulas.
- Write only to this one spreadsheet. Every other file is read-only.
- Never write customer names, emails, addresses or order-level personal data. Totals and counts only.
- Never rename tabs, reorder columns, or delete rows the owner added by hand.
- Never estimate a missing number. Stale and labelled beats guessed.

## When someone is watching

If this isn't an unattended run, end with three lines: what moved most since the last run, anything stale or red, and the top action.
