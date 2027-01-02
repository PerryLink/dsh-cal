<div align="center">

# dsh-cal

**DSH CalDAV / ICS 行事曆橋：內建 CLDR Windows→IANA 時區對映、忙閒查詢與外部與會者刪除四閘防護**

> 適用於 Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-cal-bridge`

[简体中文](README.md) · [English](README-en.md) · **繁體中文** · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## 核心亮點

- **內建 CLDR 時區歸一化**：自動將 Windows 時區名稱（如 `China Standard Time`）對映為標準 IANA 時區（如 `Asia/Shanghai`），消除跨平台排程偏移。
- **預設唯讀 + 寫入強審批**：預設 `readOnly: true` 僅開放 3 個唯讀工具，寫入工具於 `tools/pre-execute` 層阻斷；開啟寫入模式後皆須經 Fail-Closed `ctx.approval`。
- **外部與會者刪除四閘防護**：`cal_delete_event` 強制執行唯一 UID 校驗、事件摘要預覽、取消通知狀態提示與 Fail-Closed `ctx.approval`。
- **零明文憑證與摘要限流**：透過 `dsh-keyseam`（`perrylinkSecret`）宿主側注入 CalDAV 憑證，摘要受 `maxSummaryBytes`（預設 `8192` 位元組）上限約束。

## 快速開始

於目標 DSH Profile 安裝外掛：

```bash
dsh plugin --profile <name> add dsh-cal
```

安裝後即可於預設唯讀模式下呼叫 `cal_list_calendars`、`cal_query_events` 與 `cal_free_busy`。

## 內建工具

| 工具名 | 預設狀態（`readOnly: true`） | 說明 |
| --- | --- | --- |
| `cal_list_calendars` | 開放 | 列出已配置的 CalDAV 行事曆與本地 `.ics` 來源。 |
| `cal_query_events` | 開放 | 依時間視窗查詢行程並輸出標準化 IANA 時區。 |
| `cal_free_busy` | 開放 | 跨行事曆計算忙閒時段。 |
| `cal_create_event` | 隱藏（需寫入模式 + 審批） | 經 Fail-Closed `ctx.approval` 後建立行程。 |
| `cal_update_event` | 隱藏（需寫入模式 + 審批） | 經 Fail-Closed `ctx.approval` 後更新行程。 |
| `cal_delete_event` | 隱藏（需寫入模式 + 四閘審批） | 針對外部與會者啟用四閘防護的刪除工具。 |

## 配置說明

| 鍵 | 型別 | 預設值 | 說明 |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | 是否啟用 `dsh-cal` 外掛。 |
| `readOnly` | `boolean` | `true` | 僅開放 3 個唯讀工具，並於 `tools/pre-execute` 層攔截寫入工具。 |
| `defaultTimeZone` | `string` | `Asia/Shanghai` | 解析本地 `.ics` 或 CalDAV 查詢的預設 IANA 時區。 |
| `maxSummaryBytes` | `number` | `8192` | 回傳給模型的行程摘要最大位元組上限。 |

完整配置請參閱 [docs/configuration.md](docs/configuration.md)。

## 生態協同與安全邊界

- **憑證隔離與 SSRF 防護**：CalDAV 憑證由 `dsh-keyseam`（`perrylinkSecret`）宿主側解析，網路連線內建 SSRF 守衛。
- **失敗即拒寫入邊界**：審批通道不可用或遭拒時一律依 Fail-Closed 中止寫入與刪除。

## 開發校驗與授權條款

```bash
pnpm run check
```

依序執行型別檢查、建置、單元測試、`G1–G8` 門禁與 11 語 README 同步校驗。市場簡介見 [docs/MARKET-zh.md](docs/MARKET-zh.md)，授權條款見 [LICENSE](LICENSE)。
