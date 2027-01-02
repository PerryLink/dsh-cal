# CalDAV/ICS 日历桥与防误删（dsh-cal）

`dsh-cal` 是面向 Digital Staff Hub（DSH）的 **CalDAV 与本地 `.ics` 日历桥插件**（Cordis ID `perrylink-cal-bridge`）。它内置 CLDR Windows 到 IANA 时区归一化映射、跨日历忙闲查询与外部参会人四闸防误删保护，避免跨时区排会错乱或误发取消通知。

## 核心能力

- **CLDR 时区精确归一化**：自动将 Windows 时区名称（如 `China Standard Time`）映射为标准 IANA 时区（如 `Asia/Shanghai`），消除跨平台日程偏移。
- **只读默认 + 写操作审批**：默认 `readOnly: true` 仅暴露 `cal_list_calendars`、`cal_query_events` 与 `cal_free_busy`，写工具在 `tools/pre-execute` 层阻断；开启写模式后仍需走 Fail-Closed `ctx.approval`。
- **外部参会人删除四闸防护**：`cal_delete_event` 强制执行唯一 UID 校验、事件摘要展示、取消通知状态确认与 Fail-Closed `ctx.approval` 四道闸门。
- **零明文凭据与摘要限流**：通过 `dsh-keyseam`（`perrylinkSecret`）宿主侧注入 CalDAV 凭据，并以 `maxSummaryBytes`（默认 `8192` 字节）限制返回给模型的事件摘要体积。

## 适用场景

- 跨时区会议协调、忙闲时段查询与本地 `.ics` 日程导入核对。
- 需要由 Agent 协助排程、同时严防误删多人会议或错发取消邮件的团队工作区。

## 快速安装

```bash
dsh plugin --profile <name> add dsh-cal
```

安装后即可在默认只读模式下调用 `cal_list_calendars`、`cal_query_events` 与 `cal_free_busy`；如需创建、更新或删除日程，请显式配置 `readOnly: false`。
