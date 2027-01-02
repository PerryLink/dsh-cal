<div align="center">

# dsh-cal

**Puente de calendario CalDAV e ICS para DSH: mapeo CLDR Windows→IANA, consultas libre/ocupado y protección de 4 puertas al eliminar**

> Diseñado para Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-cal-bridge`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · **Español** · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## Aspectos destacados

- **Mapeo CLDR de zonas horarias**: normaliza automáticamente nombres de Windows (como `China Standard Time`) a identificadores IANA estándar (`Asia/Shanghai`).
- **Solo lectura por defecto y aprobación de escritura**: `readOnly: true` expone únicamente 3 herramientas de lectura y bloquea escrituras en `tools/pre-execute`; toda escritura exige `ctx.approval` Fail-Closed.
- **Protección de 4 puertas para asistentes externos**: `cal_delete_event` verifica UID único, muestra resumen del evento, estado de aviso de cancelación y exige `ctx.approval` Fail-Closed.
- **Autenticación sin texto plano y resúmenes acotados**: inyecta credenciales CalDAV vía `dsh-keyseam` (`perrylinkSecret`) y limita los resúmenes a `maxSummaryBytes` (`8192` bytes).

## Inicio rápido

Instala el plugin en tu perfil de DSH:

```bash
dsh plugin --profile <name> add dsh-cal
```

En el modo solo lectura predeterminado puedes usar `cal_list_calendars`, `cal_query_events` y `cal_free_busy`.

## Herramientas integradas

| Herramienta | Estado predeterminado (`readOnly: true`) | Función |
| --- | --- | --- |
| `cal_list_calendars` | Expuesta | Lista calendarios CalDAV configurados y fuentes locales `.ics`. |
| `cal_query_events` | Expuesta | Consulta eventos en una ventana temporal con zonas IANA normalizadas. |
| `cal_free_busy` | Expuesta | Calcula intervalos libres/ocupados entre calendarios. |
| `cal_create_event` | Oculta (escritura + aprobación) | Crea un evento tras `ctx.approval` Fail-Closed. |
| `cal_update_event` | Oculta (escritura + aprobación) | Actualiza un evento existente tras `ctx.approval` Fail-Closed. |
| `cal_delete_event` | Oculta (escritura + 4 puertas) | Elimina un evento con protección de 4 puertas para asistentes externos. |

## Configuración

| Clave | Tipo | Valor predeterminado | Descripción |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | Habilita o deshabilita el plugin `dsh-cal`. |
| `readOnly` | `boolean` | `true` | Expone solo 3 herramientas de lectura y bloquea escrituras en `tools/pre-execute`. |
| `defaultTimeZone` | `string` | `Asia/Shanghai` | Zona horaria IANA predeterminada para consultas `.ics` o CalDAV. |
| `maxSummaryBytes` | `number` | `8192` | Límite máximo en bytes para resúmenes de eventos devueltos al modelo. |

Consulta [docs/configuration.md](docs/configuration.md) para más detalles.

## Ecosistema y frontera de seguridad

- **Aislamiento de credenciales y SSRF**: credenciales CalDAV resueltas en el host mediante `dsh-keyseam` (`perrylinkSecret`) con protección SSRF.
- **Escrituras Fail-Closed**: cualquier fallo o rechazo de aprobación aborta inmediatamente la operación.

## Desarrollo y licencia

```bash
pnpm run check
```

Ejecuta verificación de tipos, compilación, pruebas, puertas `G1–G8` y sincronización de los 11 README. Ver [docs/MARKET-en.md](docs/MARKET-en.md) y [LICENSE](LICENSE).
