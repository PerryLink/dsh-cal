<div align="center">

# dsh-cal

**Календарный шлюз CalDAV и ICS для DSH: сопоставление часовых поясов CLDR Windows→IANA, запросы занятости и 4-ступенчатая защита удаления**

> Создан для Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-cal-bridge`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · **Русский**

</div>

## Ключевые особенности

- **Нормализация часовых поясов CLDR**: автоматически преобразует имена Windows (например, `China Standard Time`) в канонические идентификаторы IANA (`Asia/Shanghai`).
- **Только чтение по умолчанию и одобрение записи**: `readOnly: true` открывает лишь 3 инструмента чтения и блокирует запись в `tools/pre-execute`; любая запись требует Fail-Closed `ctx.approval`.
- **4-ступенчатая защита удаления для внешних участников**: `cal_delete_event` проверяет уникальный UID, показывает сводку события, статус уведомления об отмене и требует Fail-Closed `ctx.approval`.
- **Аутентификация без открытого текста и лимит сводок**: учётные данные CalDAV подставляются через `dsh-keyseam` (`perrylinkSecret`), а сводка ограничена `maxSummaryBytes` (`8192` байт).

## Быстрый старт

Установите плагин в ваш профиль DSH:

```bash
dsh plugin --profile <name> add dsh-cal
```

В режиме «только чтение» по умолчанию сразу доступны `cal_list_calendars`, `cal_query_events` и `cal_free_busy`.

## Инструменты

| Инструмент | По умолчанию (`readOnly: true`) | Назначение |
| --- | --- | --- |
| `cal_list_calendars` | Доступен | Список настроенных календарей CalDAV и локальных `.ics`. |
| `cal_query_events` | Доступен | Запрос событий за период с нормализованными часовыми поясами IANA. |
| `cal_free_busy` | Доступен | Расчёт свободных и занятых интервалов по календарям. |
| `cal_create_event` | Скрыт (запись + одобрение) | Создание события после Fail-Closed `ctx.approval`. |
| `cal_update_event` | Скрыт (запись + одобрение) | Изменение события после Fail-Closed `ctx.approval`. |
| `cal_delete_event` | Скрыт (запись + 4 ступени) | Удаление события с 4-ступенчатой защитой внешних участников. |

## Конфигурация

| Ключ | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | Включает или отключает плагин `dsh-cal`. |
| `readOnly` | `boolean` | `true` | Открывает только 3 инструмента чтения и блокирует запись в `tools/pre-execute`. |
| `defaultTimeZone` | `string` | `Asia/Shanghai` | Часовой пояс IANA по умолчанию для запросов `.ics` и CalDAV. |
| `maxSummaryBytes` | `number` | `8192` | Максимальный размер сводки событий для модели (в байтах). |

Подробности см. в [docs/configuration.md](docs/configuration.md).

## Экосистема и границы безопасности

- **Изоляция секретов и SSRF**: учётные данные CalDAV разрешаются на хосте через `dsh-keyseam` (`perrylinkSecret`) с защитой от SSRF.
- **Fail-Closed запись**: при отказе или недоступности подтверждения любые изменения календаря отменяются.

## Разработка и лицензия

```bash
pnpm run check
```

Запускает проверку типов, сборку, тесты, проверки `G1–G8` и синхронизацию 11 файлов README. См. [docs/MARKET-en.md](docs/MARKET-en.md) и [LICENSE](LICENSE).
