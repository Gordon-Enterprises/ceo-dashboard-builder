---
name: plan-rollout
description: Plan and run the rollout of an executive dashboard in a company or enterprise - sponsors, audiences, metric catalog with owners and definitions, data source access, pilot, review cadence and governance. Use first when a team or organization (not just a single owner) wants a leadership scorecard or KPI dashboard that Claude keeps updated, or asks how to fit one into their existing workflow.
---

# Plan the dashboard rollout

A dashboard only changes decisions if it is part of how the company already runs: the people who own each number agree with it, it arrives before the meetings that use it, and there is a clear way to change it. This skill turns that into a plan, then hands off to `setup-scorecard`, `refresh-scorecard`, `schedule-refresh`, `leadership-review` and `build-private-page`.

Work through the phases in order. Ask only what you can't find in the conversation, the organization's documents or its connected tools. Write the result as a rollout plan (a document in the organization's usual doc tool if one is connected, otherwise Markdown in the conversation) with one section per phase, and keep it updated as decisions are made.

## Phase 1: Purpose and people

Capture:

- **Sponsor**: the executive who owns the dashboard and settles disputes about definitions.
- **Audiences**: for each one (for example the executive team, finance, marketing, operations, a board), the 3 to 5 questions it must answer and the meeting it feeds.
- **Units**: how the business is cut. Business units, departments, products, regions, brands or legal entities. These become the rows of the Units tab.
- **Operator**: the person who runs the refresh day to day and answers "why is this number wrong?".
- **Goal**: the organization's main objective this year (growth, profit, cash, retention). The first rows of the scorecard track it.

## Phase 2: Metric catalog

For every metric an audience needs, agree:

| Field | Example |
| --- | --- |
| Metric | Net revenue |
| Definition | Gross sales minus refunds and discounts, excluding tax |
| Unit and period | USD, month to date and year to date |
| Owner | The person accountable for the number (a role, not a tool) |
| Source of truth | The one system it comes from |
| Refresh frequency | Daily, weekly or monthly |
| Target and thresholds | What counts as green, yellow and red |
| Audiences | Which views show it |

Rules:

- One source of truth per metric. If two systems disagree, the owner picks one and the other becomes a reconciliation check.
- Start with no more than 15 metrics. More can come after the pilot.
- No metric without an owner. An unowned metric goes on a "proposed" list instead.

These rows become the Metrics tab created by `setup-scorecard`.

## Phase 3: Sources and access

For each source of truth, record: the system, its admin, the connector Claude will use, the access level needed (read-only wherever possible), and who must approve that access under the organization's IT or security policy.

- Connect sources with the least access that answers the metrics. The refresh writes to one spreadsheet only.
- The scorecard itself needs two connectors approved: Google Drive, to find the spreadsheet, and Google Sheets, to read and write it. Google Drive alone can't edit cells.
- Use the connectors the organization has approved. If a system has no connector, use an export the system already produces into a spreadsheet or shared drive, or list it as a gap.
- Note any data that is regulated or confidential (payroll, health, personal data). The scorecard holds totals only, never records about individual people or customers.
- If the organization requires it, get IT or security sign-off on the connectors, the spreadsheet's sharing and the private page before the pilot.

## Phase 4: Build

Hand off in this order:

1. `setup-scorecard` with the units, metric catalog and sources from phases 1 to 3.
2. `refresh-scorecard` once by hand. The operator and each metric owner check their numbers against the source system.
3. `schedule-refresh` once the numbers match.
4. `build-private-page` if the audiences need a web view with sign-in limited to the company's accounts. Otherwise, share the spreadsheet itself with view-only access.

## Phase 5: Pilot (2 to 4 weeks)

- One audience first, usually the executive team.
- Each week, every metric owner confirms or corrects their numbers. Corrections become rules in the About tab, never edits to the scheduled task.
- Track: refresh success rate (Run log), number of corrections per week, and whether the meeting used the dashboard instead of slides or exports.
- Exit criteria, agreed with the sponsor before the pilot starts: for example, two clean weeks in a row with no corrections, and the weekly meeting run from the dashboard.

## Phase 6: Operating rhythm

| When | What | Who |
| --- | --- | --- |
| Every morning | Scheduled refresh; the operator checks the Health view and the Run log | Operator |
| Weekly, before the leadership meeting | `leadership-review` writes the summary: what moved, what's off track, recommended actions | Operator, then sponsor |
| Monthly | Metric owners review their definitions, targets and thresholds | Owners |
| Quarterly | Sponsor reviews which metrics still matter; add, retire or redefine | Sponsor |

## Phase 7: Governance

- **Change requests.** Anyone can propose a change to a metric, a rule or a view. The metric owner approves definition changes, the sponsor approves new or retired metrics, and the operator applies them as rows in the About tab with the date and approver.
- **Access.** The spreadsheet's sharing and the page's allowed accounts change together, through the organization's normal access request process. Review them quarterly and when people join or leave.
- **Audit trail.** The Run log records every refresh, and the About tab records every rule change with its date and approver.
- **Continuity.** At least two people know how to run, pause and fix the refresh. Write down where the spreadsheet, scheduled task and page live.

## Finish

Give the sponsor the rollout plan, the open decisions with their owners, and the next step (usually `setup-scorecard`).
