# dsh-cal

[简体中文](README.md) · [English](README-en.md)

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

English | [简体中文](README-zh.md)

**CalDAV and ICS calendar bridge for DeepSeek Harness with built-in CLDR Windows-to-IANA timezone mapping, free/busy queries, and 4-gate protection against accidental event deletion.**

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · Apache-2.0 · Zero runtime dependencies
<!-- /automd:compat -->

## Overview

`dsh-cal` connects DeepSeek Harness to CalDAV servers and local `.ics` calendar files. It ships a built-in CLDR Windows-to-IANA timezone table (normalizing names such as `China Standard Time` to `Asia/Shanghai`), enforces three-layer read-only defaults exposing only three read tools, authenticates via `dsh-keyseam`, and guards external-attendee deletions with a four-gate Fail-Closed approval workflow.

## Quick Start

> **Before You Start**: Local `.ics` files work without extra credentials; CalDAV servers require storing your credential handle in `dsh-keyseam` first (`perrylinkSecret`). Defaults to `readOnly: true`.

Install the plugin and add its profile patch (`cordis.patch.yml`):

```bash
dsh plugin --profile <name> add dsh-cal
# Replace <name> with `desktop` (DSH Desktop) or `web` (CLI/Web)
```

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

**First prompt to try**: `List my calendars and check my free/busy slots for tomorrow` (calls `cal_list_calendars` / `cal_free_busy`; switch `readOnly: false` only when you want approval-gated event creation, updates, or deletion).

## Core Capabilities

- **CalDAV & local `.ics` support**: Reads and writes both CalDAV calendars and local ICS files with bounded summaries (`<= maxSummaryBytes`).
- **Built-in CLDR timezone normalization**: Maps Windows timezone identifiers (e.g., `China Standard Time` → `Asia/Shanghai`) to canonical IANA zones automatically.
- **Four-gate deletion safety**: Deleting an event with external attendees verifies a unique UID, displays the event summary, reports cancellation-notice status, and requires Fail-Closed `ctx.approval`.
- **Three-layer read-only defaults**: Defaults to `readOnly: true`, exposing only 3 read tools while blocking write tools at `tools/pre-execute`.

## How It Works

Read calls (`cal_list_calendars`, `cal_query_events`, `cal_free_busy`) parse local `.ics` files or issue SSRF-guarded CalDAV requests using host-side credentials injected by `dsh-keyseam`, normalizing Windows timezone identifiers via the bundled CLDR table and trimming output to `maxSummaryBytes`. When `readOnly` is set to `false`, write tools (`cal_create_event`, `cal_update_event`, `cal_delete_event`) pass through Fail-Closed `ctx.approval`, with `cal_delete_event` enforcing the full four-gate check.

## Commands, Tools & UI

| Tool | Default Visibility (`readOnly: true`) | Purpose |
|---|---|---|
| `cal_list_calendars` | Exposed | List available CalDAV calendars and local `.ics` files |
| `cal_query_events` | Exposed | Query events within a date window with IANA-normalized timestamps |
| `cal_free_busy` | Exposed | Compute free/busy time slots across calendars |
| `cal_create_event` | Hidden (write mode + approval) | Create a calendar event after Fail-Closed `ctx.approval` |
| `cal_update_event` | Hidden (write mode + approval) | Modify an existing event after Fail-Closed `ctx.approval` |
| `cal_delete_event` | Hidden (write mode + 4-gate approval) | Delete an event after UID, summary, notice, and approval checks |

## Configuration

Configurable options are `enabled` (`true`), `readOnly` (`true`), `defaultTimeZone` (`Asia/Shanghai`), and `maxSummaryBytes` (`8192`). See [docs/configuration.md](docs/configuration.md) for full details.

## Security Boundaries, Permissions & Known Limitations

- **Three-layer read-only enforcement**: Write tools are hidden in `readOnly: true` mode and blocked at `tools/pre-execute`.
- **Four-gate external-attendee deletion**: Prevents silent cancellation emails or accidental deletion of shared meetings.
- **Zero-plaintext credentials & SSRF guard**: CalDAV credentials are obtained through `dsh-keyseam` (`perrylinkSecret`), and network requests are SSRF-guarded.
- **Bounded output**: Event summaries are capped at `maxSummaryBytes` (`8192` bytes by default).

## Compatibility

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25 || >=26.13.1`
- **Peer dependencies**: `@deepseek-ai/cordis ^4.2.1`, `@deepseek-ai/dsh-tools >=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0`
- **Runtime dependencies**: None (zero dependencies)

## Extensions & Advanced Usage

- **Pair with `dsh-keyseam`**: Bind CalDAV credentials to specific hostnames so tokens stay isolated in host memory.
- **Pair with `dsh-mailgate`**: Cross-reference `.ics` meeting invites exported from email threads against your CalDAV schedule.

## FAQ

**Why does `dsh-cal` bundle a CLDR Windows-to-IANA mapping table?**
Outlook and Exchange `.ics` invites frequently emit Windows timezone names like `China Standard Time`; normalizing them to IANA (`Asia/Shanghai`) prevents off-by-hours scheduling bugs.

**How many tools are exposed by default?**
3 read-only tools (`cal_list_calendars`, `cal_query_events`, `cal_free_busy`). The 3 write tools require `readOnly: false` plus Fail-Closed `ctx.approval`.

**Does `dsh-cal` store my CalDAV password in plain text?**
No. It delegates credential injection to `dsh-keyseam` (`perrylinkSecret`).

## Ecosystem & Interoperability

`dsh-cal` (`perrylink-cal-bridge`) works alongside `dsh-keyseam` and `dsh-mailgate` in the PerryLink Wave 2 bridge suite. Browse the full catalog in [docs/family.md](docs/family.md).

## Development & License

```bash
pnpm install
pnpm run check
```

Licensed under the [Apache-2.0](LICENSE) license.

<!-- automd:footer -->
<!-- /automd:footer -->
