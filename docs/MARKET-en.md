# Calendar Bridge (dsh-cal)

`dsh-cal` is a **CalDAV and local `.ics` calendar bridge** for Digital Staff Hub (DSH), registered under Cordis ID `perrylink-cal-bridge`. It provides built-in CLDR Windows-to-IANA timezone normalization, cross-calendar free/busy queries, and 4-gate protection against accidental external-attendee event deletion.

## Key Capabilities

- **CLDR Timezone Normalization**: Maps Windows timezone labels (such as `China Standard Time`) to canonical IANA identifiers (`Asia/Shanghai`) to prevent cross-platform scheduling drift.
- **Read-Only Default & Write Approval**: Defaults to `readOnly: true`, exposing only `cal_list_calendars`, `cal_query_events`, and `cal_free_busy` while blocking writes at `tools/pre-execute`. Write tools always require Fail-Closed `ctx.approval`.
- **4-Gate External-Attendee Delete Protection**: `cal_delete_event` enforces unique UID verification, event summary preview, cancellation notice status, and Fail-Closed `ctx.approval`.
- **Zero-Plaintext Auth & Bounded Summaries**: Resolves CalDAV credentials via `dsh-keyseam` (`perrylinkSecret`) and caps model-facing summaries at `maxSummaryBytes` (`8192` bytes by default).

## Ideal For

- Cross-timezone meeting scheduling, free/busy checks, and local `.ics` inspection.
- Workspaces delegating calendar triage to an agent without risking accidental mass cancellations.

## Quick Install

```bash
dsh plugin --profile <name> add dsh-cal
```

Start immediately in read-only mode with `cal_list_calendars`, `cal_query_events`, and `cal_free_busy`.
