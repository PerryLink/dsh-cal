# dsh-cal

[简体中文](README.md) · [English](README-en.md)

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)


**面向 DeepSeek Harness 的 CalDAV / ICS 日历桥：内置 CLDR Windows→IANA 时区映射、忙闲查询与外部参会人四闸防误删保护。**

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0`（兼容 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · 零运行时依赖
<!-- /automd:compat -->


### 装完后第一句试试

> 用 `cal_list_calendars` 列出我的日历源，并查询本周日程与空闲时段（`cal_free_busy`）。

## 简介

`dsh-cal` 为 DeepSeek Harness 提供 CalDAV 与本地 `.ics` 日历双向解析能力。内置 CLDR Windows 时区名到 IANA 时区的映射表（如 `China Standard Time` → `Asia/Shanghai`），默认开启三层只读保护仅暴露 3 个查询工具，凭证通过 `dsh-keyseam` 注入，并在删除含外部参会人的日程时执行四闸防误删审批。

## 快速上手

安装插件并在 Profile 中引入 `cordis.patch.yml`：

```bash
dsh plugin --profile <name> add dsh-cal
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

默认即可使用 `cal_list_calendars`、`cal_query_events` 与 `cal_free_busy`（例如直接发送：“用 `cal_list_calendars` 列出我的日历并查询本周日程”）；本地 `.ics` 文件零凭据可用，远程 CalDAV 服务请先安装配置 `dsh-keyseam`。仅在需要新建、修改或删除日程时再将 `readOnly` 设为 `false`。


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **CalDAV 与本地 `.ics` 双向解析**：支持标准 CalDAV 服务器及本地 `.ics` 文件，输出受 `maxSummaryBytes` 字节预算控制。
- **内置 CLDR 时区规范化**：自动将 Outlook/Exchange 常见的 Windows 时区名转换为标准 IANA 时区，避免跨时区错位。
- **四闸防误删保护**：删除包含外部参会人的日程前，强制校验唯一 UID、展示日程摘要、标注取消通知状态并通过 Fail-Closed `ctx.approval`。
- **三层只读防绕过**：默认 `readOnly: true` 仅暴露 3 个只读工具，并在 `tools/pre-execute` 层阻断写工具绕过。

## 工作原理

只读工具（`cal_list_calendars`、`cal_query_events`、`cal_free_busy`）解析本地 `.ics` 或通过 `dsh-keyseam` 注入的宿主凭证发起带 SSRF 防护的 CalDAV 请求，利用内置 CLDR 映射表统一时区并裁剪摘要至 `maxSummaryBytes`。开启写模式后，`cal_create_event`、`cal_update_event` 与 `cal_delete_event` 均须通过 Fail-Closed `ctx.approval`，其中删除操作额外执行四闸校验。

## 命令、工具与界面

| 工具 | 默认可见性（`readOnly: true`） | 用途 |
|---|---|---|
| `cal_list_calendars` | 默认暴露 | 列出已配置的 CalDAV 日历与本地 `.ics` 源 |
| `cal_query_events` | 默认暴露 | 按时间范围查询日程并统一为 IANA 时区 |
| `cal_free_busy` | 默认暴露 | 计算跨日历的空闲/忙碌时段 |
| `cal_create_event` | 隐藏（写模式 + 审批） | 经 Fail-Closed `ctx.approval` 后创建日程 |
| `cal_update_event` | 隐藏（写模式 + 审批） | 经 Fail-Closed `ctx.approval` 后更新日程 |
| `cal_delete_event` | 隐藏（写模式 + 四闸审批） | 经 UID、摘要、通知状态与审批四闸校验后删除日程 |

## 配置

支持 `enabled`（`true`）、`readOnly`（`true`）、`defaultTimeZone`（`Asia/Shanghai`）与 `maxSummaryBytes`（`8192`）。完整配置说明见 [docs/configuration.md](docs/configuration.md)。

## 安全边界、权限与已知限制

- **三层只读保护**：默认隐藏写工具并在 `tools/pre-execute` 阻断绕过调用。
- **四闸防误删**：针对含外部参会人的会议强制核验 UID 与取消通知影响，避免误发取消邮件。
- **零明文凭证与 SSRF 防护**：CalDAV 认证走 `dsh-keyseam`（`perrylinkSecret`），网络请求受 SSRF 校验保护。
- **输出字节预算**：日程摘要默认上限 `8192` 字节，防止大批量日程撑爆上下文。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（兼容 `0.4.1-alpha.1` PTC 默认模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **对等依赖**：`@deepseek-ai/cordis ^4.3.0`、`@deepseek-ai/dsh-tools >=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0`
- **运行时依赖**：无（零依赖）

## 扩展与进阶

- **联动 `dsh-keyseam`**：将 CalDAV 凭证严格绑定至目标日历域名，实现宿主内存级凭证隔离。
- **联动 `dsh-mailgate`**：将邮件中收到的 `.ics` 会议邀请与当前 CalDAV 日程交叉比对忙闲状态。

## FAQ

**为什么要内置 CLDR Windows→IANA 时区映射表？**
Outlook 和 Exchange 导出的 `.ics` 常使用 `China Standard Time` 等 Windows 时区名，统一映射为标准 IANA 时区（`Asia/Shanghai`）可彻底避免跨时区时间偏移。

**默认会暴露几个工具？**
默认 `readOnly: true` 仅暴露 3 个只读工具（`cal_list_calendars`、`cal_query_events`、`cal_free_busy`），其余 3 个写工具需显式开启写模式并通过审批。

**插件会明文保存 CalDAV 密码吗？**
不会。认证凭证统一由 `dsh-keyseam`（`perrylinkSecret`）在宿主侧注入。

## 生态与互操作

`dsh-cal`（`perrylink-cal-bridge`）属于 PerryLink Wave 2 桥接套件，与 `dsh-keyseam`、`dsh-mailgate` 原生协作。完整插件家族见 [docs/family.md](docs/family.md)。

## 开发与许可证

```bash
pnpm install
pnpm run check
```

基于 [Apache-2.0](LICENSE) 许可证开源。

<!-- automd:footer -->
<!-- /automd:footer -->
