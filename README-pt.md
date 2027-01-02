<div align="center">

# dsh-cal

**Ponte de calendário CalDAV e ICS para DSH: mapeamento CLDR Windows→IANA, consulta livre/ocupado e proteção de 4 barreiras na exclusão**

> Desenvolvido para Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-cal-bridge`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · **Português** · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## Destaques

- **Mapeamento CLDR de fusos horários**: converte nomes do Windows (como `China Standard Time`) em identificadores IANA padrão (`Asia/Shanghai`).
- **Somente leitura por padrão e aprovação de escrita**: `readOnly: true` expõe apenas 3 ferramentas de leitura e bloqueia gravações em `tools/pre-execute`; escritas exigem `ctx.approval` Fail-Closed.
- **Proteção de 4 barreiras para participantes externos**: `cal_delete_event` exige UID único, prévia do resumo, status de aviso de cancelamento e `ctx.approval` Fail-Closed.
- **Autenticação sem texto simples e resumos limitados**: resolve credenciais CalDAV via `dsh-keyseam` (`perrylinkSecret`) e limita resumos a `maxSummaryBytes` (`8192` bytes).

## Início rápido

Instale o plugin no seu perfil DSH:

```bash
dsh plugin --profile <name> add dsh-cal
```

No modo somente leitura padrão, use `cal_list_calendars`, `cal_query_events` e `cal_free_busy`.

## Ferramentas incluídas

| Ferramenta | Padrão (`readOnly: true`) | Finalidade |
| --- | --- | --- |
| `cal_list_calendars` | Exposta | Lista calendários CalDAV configurados e arquivos `.ics` locais. |
| `cal_query_events` | Exposta | Consulta eventos em um intervalo com fusos IANA normalizados. |
| `cal_free_busy` | Exposta | Calcula intervalos livres/ocupados entre calendários. |
| `cal_create_event` | Oculta (escrita + aprovação) | Cria um evento após `ctx.approval` Fail-Closed. |
| `cal_update_event` | Oculta (escrita + aprovação) | Atualiza um evento existente após `ctx.approval` Fail-Closed. |
| `cal_delete_event` | Oculta (escrita + 4 barreiras) | Exclui um evento com proteção de 4 barreiras para participantes externos. |

## Configuração

| Chave | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | Ativa ou desativa o plugin `dsh-cal`. |
| `readOnly` | `boolean` | `true` | Expõe apenas 3 ferramentas de leitura e bloqueia gravações em `tools/pre-execute`. |
| `defaultTimeZone` | `string` | `Asia/Shanghai` | Fuso horário IANA padrão para consultas `.ics` ou CalDAV. |
| `maxSummaryBytes` | `number` | `8192` | Limite máximo em bytes para resumos de eventos enviados ao modelo. |

Consulte [docs/configuration.md](docs/configuration.md) para detalhes completos.

## Ecossistema e fronteira de segurança

- **Isolamento de credenciais e SSRF**: credenciais CalDAV resolvidas no host via `dsh-keyseam` (`perrylinkSecret`) com guarda SSRF.
- **Escritas Fail-Closed**: qualquer recusa ou indisponibilidade de aprovação cancela imediatamente alterações.

## Desenvolvimento e licença

```bash
pnpm run check
```

Executa checagem de tipos, build, testes, portões `G1–G8` e sincronização dos 11 README. Veja [docs/MARKET-en.md](docs/MARKET-en.md) e [LICENSE](LICENSE).
