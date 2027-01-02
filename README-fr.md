<div align="center">

# dsh-cal

**Passerelle calendrier CalDAV & ICS pour DSH : mappage CLDR Windows→IANA, requêtes libre/occupé et suppression à 4 verrous**

> Conçu pour Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-cal-bridge`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · **Français** · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## Points forts

- **Mappage CLDR des fuseaux horaires** : convertit les noms Windows (comme `China Standard Time`) en identifiants IANA normalisés (`Asia/Shanghai`).
- **Lecture seule par défaut et approbation d'écriture** : `readOnly: true` n'expose que 3 outils de lecture et bloque les écritures dans `tools/pre-execute` ; toute écriture exige `ctx.approval` Fail-Closed.
- **Suppression à 4 verrous pour participants externes** : `cal_delete_event` vérifie l'UID unique, affiche le résumé, l'état de notification d'annulation et impose `ctx.approval` Fail-Closed.
- **Auth sans texte clair et résumés bornés** : identifiants CalDAV résolus via `dsh-keyseam` (`perrylinkSecret`) et résumés plafonnés à `maxSummaryBytes` (`8192` octets).

## Démarrage rapide

Installez le plugin dans votre profil DSH :

```bash
dsh plugin --profile <name> add dsh-cal
```

En mode lecture seule par défaut, utilisez `cal_list_calendars`, `cal_query_events` et `cal_free_busy`.

## Outils fournis

| Outil | État par défaut (`readOnly: true`) | Rôle |
| --- | --- | --- |
| `cal_list_calendars` | Exposé | Liste les calendriers CalDAV et sources `.ics` locales. |
| `cal_query_events` | Exposé | Interroge les événements sur une période avec fuseaux IANA normalisés. |
| `cal_free_busy` | Exposé | Calcule les créneaux libres/occupés entre calendriers. |
| `cal_create_event` | Masqué (écriture + approbation) | Crée un événement après `ctx.approval` Fail-Closed. |
| `cal_update_event` | Masqué (écriture + approbation) | Met à jour un événement après `ctx.approval` Fail-Closed. |
| `cal_delete_event` | Masqué (écriture + 4 verrous) | Supprime un événement avec 4 verrous pour participants externes. |

## Configuration

| Clé | Type | Valeur par défaut | Description |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | Active ou désactive le plugin `dsh-cal`. |
| `readOnly` | `boolean` | `true` | N'expose que 3 outils de lecture et bloque les écritures dans `tools/pre-execute`. |
| `defaultTimeZone` | `string` | `Asia/Shanghai` | Fuseau horaire IANA par défaut pour les requêtes `.ics` ou CalDAV. |
| `maxSummaryBytes` | `number` | `8192` | Plafond en octets des résumés d'événements renvoyés au modèle. |

Voir [docs/configuration.md](docs/configuration.md) pour tous les paramètres.

## Écosystème et frontière de sécurité

- **Isolation des identifiants et SSRF** : secrets CalDAV injectés côté hôte via `dsh-keyseam` (`perrylinkSecret`) avec garde SSRF.
- **Écritures Fail-Closed** : tout refus ou indisponibilité d'approbation annule immédiatement la mutation.

## Développement et licence

```bash
pnpm run check
```

Exécute la vérification des types, le build, les tests, les portes `G1–G8` et la synchronisation des 11 README. Voir [docs/MARKET-en.md](docs/MARKET-en.md) et [LICENSE](LICENSE).
