---
name: schedule-refresh
description: Set up a daily scheduled Claude task that refreshes a CEO scorecard Google Sheet before the owner starts work. Use when someone asks to automate, schedule or run their scorecard or dashboard refresh every day.
---

# Schedule the daily refresh

1. **Confirm a manual run worked.** If `refresh-scorecard` hasn't run successfully at least once for this sheet, run it now and fix any About rules first. A task that fails by hand fails at 7 AM.
2. **Pick the time.** Ask when the owner usually checks their numbers and their time zone. Schedule about an hour before. Daily, or weekdays only if they prefer.
3. **Create the scheduled task** in the owner's Claude (the Scheduled page's New task, or the schedule option offered in this conversation), with:
   - Name: `<Company> scorecard refresh`
   - Prompt:

     ```
     Use the refresh-scorecard skill to refresh the scorecard in Google Sheet <sheet-id>.
     Read its About tab first. This run is unattended: don't ask questions; record
     anything you can't do in the Run log and carry on.
     ```
   - The connectors the refresh needs: Google Drive plus each data source in the Freshness tab.
4. **Permissions for unattended runs.** A scheduled run can't stop to ask. Tell the owner which tools to allow for this task: the Google Drive read and write tools, and the read tools of each data connector. Everything else can stay on "ask".
5. **Tell the owner** the schedule in their time zone, how to run it on demand, and to glance at the Run log for the first week.

Don't create a second task if one already refreshes the same sheet; offer to change the existing one instead.
