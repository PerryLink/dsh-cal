<div align="center">

# dsh-cal

**CalDAV- & ICS-Kalender-Bridge für DSH: CLDR Windows→IANA-Zeitzonen-Mapping, Frei/Belegt-Abfragen und 4-stufiger Löschschutz**

> Entwickelt für Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-cal-bridge`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · **Deutsch** · [Русский](README-ru.md)

</div>

## Highlights

- **CLDR-Zeitzonen-Normalisierung**: Übersetzt Windows-Zeitzonennamen (z. B. `China Standard Time`) automatisch in kanonische IANA-Bezeichner (`Asia/Shanghai`).
- **Standardmäßig schreibgeschützt & Schreibfreigabe**: `readOnly: true` exponiert nur 3 Nur-Lese-Werkzeuge und blockiert Schreibzugriffe in `tools/pre-execute`; Schreiboperationen erfordern Fail-Closed `ctx.approval`.
- **4-stufiger Löschschutz für externe Teilnehmer**: `cal_delete_event` prüft eindeutige UID, zeigt Ereignisvorschau sowie Absage-Benachrichtigungsstatus und erzwingt Fail-Closed `ctx.approval`.
- **Klarschriftfreie Auth & begrenzte Zusammenfassungen**: CalDAV-Zugangsdaten über `dsh-keyseam` (`perrylinkSecret`) und Byte-Limit `maxSummaryBytes` (`8192` Bytes).

## Schnellstart

Installiere das Plugin in deinem DSH-Profil:

```bash
dsh plugin --profile <name> add dsh-cal
```

Im Schreibschutzmodus stehen `cal_list_calendars`, `cal_query_events` und `cal_free_busy` sofort bereit.

## Enthaltene Werkzeuge

| Werkzeug | Standard (`readOnly: true`) | Zweck |
| --- | --- | --- |
| `cal_list_calendars` | Aktiv | Listet konfigurierte CalDAV-Kalender und lokale `.ics`-Quellen auf. |
| `cal_query_events` | Aktiv | Fragt Termine in einem Zeitfenster mit normalisierten IANA-Zeitzonen ab. |
| `cal_free_busy` | Aktiv | Berechnet Frei/Belegt-Zeiträume über mehrere Kalender. |
| `cal_create_event` | Verborgen (Schreibmodus + Freigabe) | Erstellt einen Termin nach Fail-Closed `ctx.approval`. |
| `cal_update_event` | Verborgen (Schreibmodus + Freigabe) | Aktualisiert einen Termin nach Fail-Closed `ctx.approval`. |
| `cal_delete_event` | Verborgen (Schreibmodus + 4 Stufen) | Löscht einen Termin mit 4-stufigem Schutz für externe Teilnehmer. |

## Konfiguration

| Schlüssel | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | Aktiviert oder deaktiviert das Plugin `dsh-cal`. |
| `readOnly` | `boolean` | `true` | Exponiert nur 3 Nur-Lese-Werkzeuge und blockiert Schreibzugriffe in `tools/pre-execute`. |
| `defaultTimeZone` | `string` | `Asia/Shanghai` | Standard-IANA-Zeitzone für lokale `.ics`- oder CalDAV-Abfragen. |
| `maxSummaryBytes` | `number` | `8192` | Maximales Byte-Budget für an das Modell gelieferte Terminzusammenfassungen. |

Siehe [docs/configuration.md](docs/configuration.md) für Details.

## Ökosystem & Sicherheitsgrenze

- **Zugangsdaten-Isolation & SSRF-Schutz**: CalDAV-Geheimnisse werden hostseitig über `dsh-keyseam` (`perrylinkSecret`) aufgelöst; Verbindungen sind SSRF-geschützt.
- **Fail-Closed-Schreibgrenze**: Bei fehlender oder abgelehnter Freigabe werden Änderungen sofort abgebrochen.

## Entwicklung & Lizenz

```bash
pnpm run check
```

Führt Typprüfung, Build, Tests, `G1–G8`-Gates und die Synchronisationsprüfung aller 11 README-Dateien aus. Siehe [docs/MARKET-en.md](docs/MARKET-en.md) und [LICENSE](LICENSE).
