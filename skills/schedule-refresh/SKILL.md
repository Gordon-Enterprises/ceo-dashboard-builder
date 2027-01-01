---
name: schedule-refresh
description: Set up a scheduled Claude task that refreshes an executive scorecard Google Sheet before the working day starts. Use when someone asks to automate, schedule or run their scorecard or dashboard refresh every day.
---

# Schedule the daily refresh

1. **Confirm a manual run worked.** If `refresh-scorecard` hasn't run successfully at least once for this sheet, run it now and have each metric owner check their numbers first. A task that fails by hand fails at 7 AM.
2. **Pick the time.** Ask when the numbers are first needed (a daily stand-up, the start of the working day) and the organization's time zone. Schedule about an hour before. Daily, or weekdays only.
3. **Create the scheduled task** in the Claude account of the operator who runs the dashboard (the Scheduled page's New task, or the schedule option offered in this conversation), with:
   - Name: `<Organization> scorecard refresh`
   - Prompt:

     ```
     Use the refresh-scorecard skill to refresh the scorecard in Google Sheet <sheet-id>.
     Read its About tab first. This run is unattended: don't ask questions; record
     anything you can't do in the Run log and carry on. The one exception: if you have
     no tool that can edit that sheet's cells, stop and say so. Never create another sheet.
     ```
   - The connectors the refresh needs: Google Sheets (reads and writes the scorecard), Google Drive (finds files) and each data source in the Freshness tab. Google Drive alone can't edit cells, so don't schedule the task without Google Sheets.
4. **Permissions for unattended runs.** A scheduled run can't stop to ask. Tell the operator which tools to allow for this task:
   - Google Sheets, the tools that read and write cells. At the time of writing they are `get_spreadsheet` and `get_values` to read, and `update_values`, `append_values`, `batch_clear_values` and `update_spreadsheet` to write. If the names have changed, pick the tools whose descriptions say they do this.
   - Google Drive, the search and read tools only. The refresh never changes files through Google Drive.
   - Each data connector, the read tools.

   Everything else can stay on "ask".
5. **Tell the operator** the schedule in their time zone, how to run it on demand, and to glance at the Run log for the first week.

Don't create a second task if one already refreshes the same sheet; offer to change the existing one instead. If the rollout plan has a weekly leadership meeting, also offer to schedule `leadership-review` before it.
