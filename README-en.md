<div align="center">

# dsh-cal

**CalDAV & ICS calendar bridge for DSH: built-in CLDR Windows-to-IANA timezone mapping, free/busy queries, and 4-gate delete protection**

> Built for Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-cal-bridge`

[简体中文](README.md) · **English** · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## Highlights

- **Built-in CLDR Timezone Mapping**: Normalizes Windows timezone names (such as `China Standard Time`) into canonical IANA identifiers (`Asia/Shanghai`) automatically.
- **Read-Only Default & Write Approval**: Defaults to `readOnly: true`, exposing only 3 read-only tools while blocking writes at `tools/pre-execute`. Write operations always require Fail-Closed `ctx.approval`.
- **4-Gate External-Attendee Delete Protection**: `cal_delete_event` enforces unique UID verification, event summary preview, cancellation notice status, and Fail-Closed `ctx.approval`.
- **Zero-Plaintext Auth & Bounded Summaries**: Injects CalDAV credentials host-side via `dsh-keyseam` (`perrylinkSecret`) and caps event summaries at `maxSummaryBytes` (`8192` bytes).

## Quick Start

Install the plugin into your DSH profile:

```bash
dsh plugin --profile <name> add dsh-cal
```

Out of the box in read-only mode, use `cal_list_calendars`, `cal_query_events`, and `cal_free_busy`.

## Built-in Tools

| Tool | Default (`readOnly: true`) | Purpose |
| --- | --- | --- |
| `cal_list_calendars` | Exposed | List configured CalDAV calendars and local `.ics` sources. |
| `cal_query_events` | Exposed | Query events within a time window with normalized IANA timezones. |
| `cal_free_busy` | Exposed | Compute free/busy intervals across calendars. |
| `cal_create_event` | Hidden (write mode + approval) | Create a calendar event after Fail-Closed `ctx.approval`. |
| `cal_update_event` | Hidden (write mode + approval) | Update an existing calendar event after Fail-Closed `ctx.approval`. |
| `cal_delete_event` | Hidden (write mode + 4-gate approval) | Delete an event with 4-gate protection for external attendees. |

## Configuration

| Key | Type | Default | Description |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | Enable or disable the `dsh-cal` plugin. |
| `readOnly` | `boolean` | `true` | Exposes only the 3 read-only tools and blocks write tools at `tools/pre-execute`. |
| `defaultTimeZone` | `string` | `Asia/Shanghai` | Default IANA timezone for local `.ics` or CalDAV queries. |
| `maxSummaryBytes` | `number` | `8192` | Maximum byte budget for event summaries returned to the model. |

See [docs/configuration.md](docs/configuration.md) for full options.

## Ecosystem & Security Boundary

- **Credential Isolation & SSRF Guard**: CalDAV credentials are resolved host-side via `dsh-keyseam` (`perrylinkSecret`) with SSRF guards on network egress.
- **Fail-Closed Writes**: Any unavailable or rejected approval immediately aborts calendar mutations.

## Development & License

```bash
pnpm run check
```

Runs typecheck, build, unit tests, `G1–G8` gates, and 11-language README sync checks. See [docs/MARKET-en.md](docs/MARKET-en.md) and [LICENSE](LICENSE).
