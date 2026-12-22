# Configuration — dsh-cal (`perrylink-cal-bridge`)

This document describes the configuration schema and registered tools for `dsh-cal` (Cordis Row ID: `perrylink-cal-bridge`).

## Profile Configuration (`cordis.patch.yml`)

```yaml
- insert:
    - id: perrylink-cal-bridge
      name: 'dsh-cal'
      config:
        enabled: true
        readOnly: true
        defaultTimeZone: Asia/Shanghai
        maxSummaryBytes: 8192
```

## Parameters

| Key | Type | Default | Description |
|---|---|---|---|
| `enabled` | `boolean` | `true` | Enable or disable the calendar bridge plugin. |
| `readOnly` | `boolean` | `true` | Exposes only the 3 read-only tools (`cal_list_calendars`, `cal_query_events`, `cal_free_busy`) and blocks write tools at `tools/pre-execute`. |
| `defaultTimeZone` | `string` | `Asia/Shanghai` | Default IANA timezone used when interpreting local ICS or CalDAV queries. Built-in CLDR mapping normalizes Windows timezone names (such as `China Standard Time` → `Asia/Shanghai`). |
| `maxSummaryBytes` | `number` | `8192` | Maximum byte budget for event summaries returned to the model. |

## Registered Tools

| Tool | Default Visibility (`readOnly: true`) | Purpose |
|---|---|---|
| `cal_list_calendars` | Exposed | List configured CalDAV calendars and local `.ics` sources. |
| `cal_query_events` | Exposed | Query events within a date/time window with normalized IANA timezones. |
| `cal_free_busy` | Exposed | Compute free/busy intervals across calendars. |
| `cal_create_event` | Hidden (write mode + approval) | Create a calendar event after Fail-Closed `ctx.approval`. |
| `cal_update_event` | Hidden (write mode + approval) | Update an existing calendar event after Fail-Closed `ctx.approval`. |
| `cal_delete_event` | Hidden (write mode + 4-gate approval) | Delete an event with 4-gate protection for external attendees (unique UID check, summary display, cancellation notice status, Fail-Closed `ctx.approval`). |
