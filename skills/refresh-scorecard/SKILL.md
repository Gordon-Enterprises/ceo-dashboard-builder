---
name: refresh-scorecard
description: Refresh an executive scorecard Google Sheet created by setup-scorecard - pull the latest numbers through connected tools following the Metrics catalog and About rules, check them, and rewrite the Scorecard, Units, Actions, Trends, Freshness, Connections and Run log tabs. Use for the scheduled refresh or when someone asks to update their scorecard or dashboard numbers.
---

# Refresh the executive scorecard

You need the scorecard's Google Sheet ID. If you weren't given it, look in Google Drive for a spreadsheet named "... Scorecard" with About and Metrics tabs and confirm it with the requester. In an unattended run, use the ID in the task prompt.

## Procedure

1. **Read the About tab first.** Every rule there overrides this skill. Newer rules override older ones.
2. **Read the Metrics tab.** Report only `active` metrics, each by its definition, period and source.
3. **Start the Run log.** Append a row: Started = now (in the organization's time zone), Result = `running`.
4. **Pull each source** listed in Freshness, with its connector. Read only. For each:
   - Success: note the data's "as of" date.
   - Failure: keep the last values for everything from that source, set its Freshness Note to `stale: <reason>`, and carry on.
5. **Rewrite Units.** One row per unit already listed. Never add or remove units unless the About tab says so. Fill Basis with the source and period, for example "ERP invoices, 2026 YTD".
6. **Rewrite Scorecard.** Rows for the goal first. Status comes from the metric's Green at and Red at thresholds. Every non-green row gets a "Biggest-ROI fix".
7. **Check yourself before you finish:**
   - Units roll up to their parents and to the Scorecard totals.
   - Finance figures match the finance source's totals for the same dates.
   - Where a rule names a second system for the same number, the two agree.
   - Every number covers the period its definition says.
   Write each mismatch into the Run log's Problems column, with the metric's owner. Never adjust a number to make a check pass.
8. **Upsert Trends** for the current month (Period = `YYYY-MM`).
9. **Update Connections.** Green = working; Yellow = expires within 14 days or returned partial data; Red = failing. Fill How to fix and Fix link for anything not green.
10. **Rewrite Actions.** The 5 highest-payoff next steps, ranked by expected payoff within 90 days, each with payoff, timeline, effort and the owner of the unit or metric involved.
11. **Update Freshness** (Data as of, Checked) for every source.
12. **Close the Run log row:** Finished, Result = `ok` or `partial`, rows written, problems.

## Rules that always apply

- Write values only, never formulas.
- Write only to this one spreadsheet. Every other file and system is read-only.
- Never write names, emails, addresses or record-level personal data about employees or customers. Totals and counts only.
- Never rename tabs, reorder columns, or delete rows that people added by hand.
- Never estimate a missing number. Stale and labelled beats guessed.
- Never change the Metrics or About tabs during a refresh. Changes go through the approval rule in About.

## When someone is watching

If this isn't an unattended run, end with three lines: what moved most since the last run, anything stale or red (with its owner), and the top action.
