<div align="center">

# dsh-cal

**DSH 向け CalDAV / ICS カレンダーブリッジ：CLDR Windows→IANA タイムゾーン変換、空き時間照会、外部参加者削除 4 重ゲート保護**

> Digital Staff Hub (DSH) `0.3.x / 0.4.x` 対応 · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-cal-bridge`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · **日本語** · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## 主な特徴

- **CLDR タイムゾーン正規化**：Windows タイムゾーン名（例：`China Standard Time`）を標準 IANA 識別子（`Asia/Shanghai`）へ自動変換します。
- **既定読み取り専用＋書き込み承認**：既定 `readOnly: true` では読み取り 3 ツールのみ公開し、書き込みツールを `tools/pre-execute` で遮断。書き込み有効時も Fail-Closed `ctx.approval` を必須とします。
- **外部参加者削除 4 重ゲート**：`cal_delete_event` は一意 UID 確認、予定要約表示、キャンセル通知状態、Fail-Closed `ctx.approval` の 4 段階を強制します。
- **ゼロ平文認証＆要約サイズ制限**：`dsh-keyseam`（`perrylinkSecret`）でホスト側認証し、要約を `maxSummaryBytes`（既定 `8192` バイト）以下に制限します。

## クイックスタート

DSH プロファイルにプラグインを追加します：

```bash
dsh plugin --profile <name> add dsh-cal
```

既定の読み取り専用モードで `cal_list_calendars`、`cal_query_events`、`cal_free_busy` をすぐに利用できます。

## 組み込みツール

| ツール | 既定状態（`readOnly: true`） | 役割 |
| --- | --- | --- |
| `cal_list_calendars` | 公開 | CalDAV カレンダーとローカル `.ics` ソースを一覧表示。 |
| `cal_query_events` | 公開 | 期間内の予定を正規化済み IANA タイムゾーンで照会。 |
| `cal_free_busy` | 公開 | 複数カレンダー横断の空き・予定あり時間帯を算出。 |
| `cal_create_event` | 非表示（書き込み＋承認） | Fail-Closed `ctx.approval` 後に予定を作成。 |
| `cal_update_event` | 非表示（書き込み＋承認） | Fail-Closed `ctx.approval` 後に予定を更新。 |
| `cal_delete_event` | 非表示（書き込み＋4 重ゲート） | 外部参加者向け 4 重ゲート保護付きで予定を削除。 |

## 設定

| キー | 型 | デフォルト | 説明 |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | `dsh-cal` プラグインの有効／無効を切り替えます。 |
| `readOnly` | `boolean` | `true` | 読み取り専用 3 ツールのみ公開し、`tools/pre-execute` で書き込みを遮断します。 |
| `defaultTimeZone` | `string` | `Asia/Shanghai` | ローカル `.ics` / CalDAV 照会時の既定 IANA タイムゾーン。 |
| `maxSummaryBytes` | `number` | `8192` | モデルへ返す予定要約の最大バイト数。 |

詳細は [docs/configuration.md](docs/configuration.md) を参照してください。

## エコシステムとセキュリティ境界

- **認証分離＆SSRF 防御**：CalDAV 認証は `dsh-keyseam`（`perrylinkSecret`）でホスト側解決し、通信に SSRF ガードを適用します。
- **Fail-Closed 書き込み制御**：承認不可または拒否時は即座に予定変更を中断します。

## 開発とライセンス

```bash
pnpm run check
```

型チェック、ビルド、テスト、`G1–G8` ゲート、11 言語 README 同期チェックを実行します。[docs/MARKET-en.md](docs/MARKET-en.md) と [LICENSE](LICENSE) を参照してください。
