<div align="center">

# dsh-cal

**DSH CalDAV / ICS 日历桥：内置 CLDR Windows→IANA 时区映射、忙闲查询与外部参会人删除四闸防护**

> 适用于 Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-cal-bridge`

**简体中文** · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## 核心亮点

- **内置 CLDR 时区归一化**：自动将 Windows 时区名称（如 `China Standard Time`）映射为标准 IANA 时区（如 `Asia/Shanghai`），消除跨平台日程偏移。
- **默认只读 + 写操作强审批**：默认 `readOnly: true` 仅暴露 3 个只读工具，写操作在 `tools/pre-execute` 层阻断；开启写模式后所有创建、修改与删除均强制走 Fail-Closed `ctx.approval`。
- **外部参会人删除四闸防护**：`cal_delete_event` 强制执行唯一 UID 校验、事件摘要展示、取消通知状态提示与 Fail-Closed `ctx.approval`，严防误删多人会议。
- **零明文凭据与摘要限流**：通过 `dsh-keyseam`（`perrylinkSecret`）宿主侧注入 CalDAV 凭据，事件摘要受 `maxSummaryBytes`（默认 `8192` 字节）硬上限控制。

## 快速开始

在目标 DSH Profile 中安装插件：

```bash
dsh plugin --profile <name> add dsh-cal
```

安装后即可在默认只读模式下调用 `cal_list_calendars`、`cal_query_events` 与 `cal_free_busy`。

## 内置工具

| 工具名 | 默认状态（`readOnly: true`） | 说明 |
| --- | --- | --- |
| `cal_list_calendars` | 开放 | 列出已配置的 CalDAV 日历与本地 `.ics` 源。 |
| `cal_query_events` | 开放 | 按时间窗口查询日程并输出归一化 IANA 时区。 |
| `cal_free_busy` | 开放 | 跨日历计算忙闲时段。 |
| `cal_create_event` | 隐藏（需写模式 + 审批） | 经 Fail-Closed `ctx.approval` 后创建日程。 |
| `cal_update_event` | 隐藏（需写模式 + 审批） | 经 Fail-Closed `ctx.approval` 后更新日程。 |
| `cal_delete_event` | 隐藏（需写模式 + 四闸审批） | 针对外部参会人启用四闸防护的日程删除工具。 |

## 配置说明

| 键 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | 是否启用 `dsh-cal` 插件。 |
| `readOnly` | `boolean` | `true` | 仅暴露 3 个只读工具，并在 `tools/pre-execute` 层拦截写工具。 |
| `defaultTimeZone` | `string` | `Asia/Shanghai` | 解析本地 `.ics` 或 CalDAV 查询时使用的默认 IANA 时区。 |
| `maxSummaryBytes` | `number` | `8192` | 返回给模型的日程摘要最大字节上限。 |

完整配置见 [docs/configuration.md](docs/configuration.md)。

## 生态协同与安全边界

- **凭证隔离与 SSRF 防护**：CalDAV 凭据由 `dsh-keyseam`（`perrylinkSecret`）在宿主侧解析，网络连接内置 SSRF 守卫。
- **失败即拒写边界**：审批通道不可用或被拒时一律按 Fail-Closed 中止写入与删除。

## 开发校验与许可证

```bash
pnpm run check
```

串联执行类型检查、构建、单元测试、`G1–G8` 门禁与 11 语 README 同步校验。市场页见 [docs/MARKET-zh.md](docs/MARKET-zh.md)，许可协议见 [LICENSE](LICENSE)。
