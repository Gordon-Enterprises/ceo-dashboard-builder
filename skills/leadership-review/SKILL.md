---
name: leadership-review
description: Write the weekly (or monthly) leadership review from an executive scorecard Google Sheet - what moved, what is off track and who owns it, data issues, and recommended actions - in the format and channel the team already uses. Use before a leadership, business or board meeting, or when someone asks for a summary of the scorecard.
---

# Write the leadership review

The review is how the dashboard enters the meeting. Keep it short enough to read in two minutes, and make every line point to a number in the scorecard.

## Inputs

- The scorecard sheet ID (if you weren't given it, find the file with the Google Drive connector and read it with the Google Sheets connector), and the period: the week (default) or month to review.
- The audience from the rollout plan (for example the executive team or a board). If none is given, write for the executive team.
- Where it goes: a document, an email draft, or a chat message, using a connector the organization already uses. If none is named, return the text in the conversation.

## Steps

1. Read About and Metrics, then Scorecard, Units, Actions, Trends (this period and the one before), Freshness, Connections and Run log.
2. Check freshness first. If any source behind a headline metric is stale or red, say so at the top, with the metric owner and since when.
3. Write the review:

   **Headline.** One sentence on progress toward the goal, with the number and its change.

   **What moved.** The 3 to 5 largest changes since the last period, each as: metric, value, change, and the likely reason if the data shows one. Label anything inferred as such.

   **Off track.** Every metric at red, and any at yellow for two periods in a row, each with its owner and the "Biggest-ROI fix" from the scorecard.

   **Decisions needed.** Items that need the audience to choose, each with the options and a recommendation.

   **Actions.** The top 3 from the Actions tab, with owner, expected payoff and timeline, and the status of last period's actions.

   **Data notes.** Problems from the Run log this period, and any metric definitions changed in About.

4. Use the metric names and units exactly as the Metrics tab defines them. Don't introduce numbers that aren't in the sheet.
5. Deliver it to the agreed place. Send nothing to people outside the organization, and create an email as a draft unless the requester tells you to send it.

## Scheduling it

To have the review ready before a regular meeting, offer to schedule it as its own task (for example Mondays at 7 AM, before a 9 AM meeting), with the prompt: "Use the leadership-review skill on Google Sheet <sheet-id> for last week and <deliver it as agreed>."
