# dsh-cal（CalDAV / ICS 日历桥与四闸防误删）

> **npm 包名**：`dsh-cal` · **Cordis Row ID**：`perrylink-cal-bridge` · **Wave 2 (P1)**

## 能力边界与安全模型
- 支持 CalDAV 与本地 `.ics` 双向解析，内置 **CLDR Windows 时区名到 IANA 时区映射表**（如 `China Standard Time` → `Asia/Shanghai`）。
- **四闸防误删**：删除外部参会人日程强制校验唯一 UID、展示日程摘要、标注取消通知状态并经过 Fail-Closed `ctx.approval`。
- **三层只读防绕过（G5）**：默认 `readOnly: true` 仅暴露 3 个只读工具，`tools/pre-execute` 阻断写工具绕过。

## 工具清单（6 个，只读默认暴露 3 个）
`cal_list_calendars` · `cal_query_events` · `cal_free_busy` · `cal_create_event` · `cal_update_event` · `cal_delete_event`
