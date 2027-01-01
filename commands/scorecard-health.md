---
description: Check the scorecard's data health - stale sources, failing connectors, refresh failures
argument-hint: "[sheet ID or link]"
---

Check the health of the executive scorecard in the sheet named with this command (find it with the Google Drive connector if none was given). With the Google Sheets connector, read the Freshness, Connections and Run log tabs, and don't change anything. Report:

- Any source that is stale, and since when.
- Any connector at Red or Yellow, what's happening, how to fix it, and its expiry date.
- Refresh runs in the last 7 days that failed or were partial, with their problems.
- Whether the scheduled refresh appears to be running (a Run log row for each expected day).

End with the one fix that matters most.
