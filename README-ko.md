<div align="center">

# dsh-cal

**DSH CalDAV / ICS 캘린더 브리지: CLDR Windows→IANA 시간대 매핑, 한가함/바쁨 조회, 외부 참석자 삭제 4중 게이트 보호**

> Digital Staff Hub (DSH) `0.3.x / 0.4.x` 지원 · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-cal-bridge`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · **한국어** · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## 주요 특징

- **CLDR 시간대 자동 정규화**: Windows 시간대 이름(예: `China Standard Time`)을 표준 IANA 식별자(`Asia/Shanghai`)로 자동 변환합니다.
- **기본 읽기 전용 + 쓰기 승인**: 기본 `readOnly: true`에서 읽기 전용 도구 3개만 공개하고 `tools/pre-execute`에서 쓰기를 차단하며, 쓰기 모드에서도 Fail-Closed `ctx.approval`이 필수입니다.
- **외부 참석자 삭제 4중 게이트**: `cal_delete_event`는 고유 UID 확인, 일정 요약 표시, 취소 알림 상태, Fail-Closed `ctx.approval` 4단계를 강제합니다.
- **제로 평문 인증 및 요약 제한**: `dsh-keyseam`(`perrylinkSecret`)으로 CalDAV 자격 증명을 주입하고 요약을 `maxSummaryBytes`(기본 `8192`바이트)로 제한합니다.

## 빠른 시작

DSH 프로필에 플러그인을 설치합니다:

```bash
dsh plugin --profile <name> add dsh-cal
```

기본 읽기 전용 모드에서 `cal_list_calendars`, `cal_query_events`, `cal_free_busy`를 바로 사용할 수 있습니다.

## 내장 도구

| 도구 | 기본 상태(`readOnly: true`) | 설명 |
| --- | --- | --- |
| `cal_list_calendars` | 공개 | 설정된 CalDAV 캘린더와 로컬 `.ics` 소스 목록 조회. |
| `cal_query_events` | 공개 | 정규화된 IANA 시간대로 기간 내 일정 조회. |
| `cal_free_busy` | 공개 | 여러 캘린더의 바쁨/비어 있음 구간 계산. |
| `cal_create_event` | 숨김(쓰기 모드 + 승인) | Fail-Closed `ctx.approval` 후 일정 생성. |
| `cal_update_event` | 숨김(쓰기 모드 + 승인) | Fail-Closed `ctx.approval` 후 일정 수정. |
| `cal_delete_event` | 숨김(쓰기 모드 + 4중 게이트) | 외부 참석자 4중 게이트 보호 적용 일정 삭제. |

## 설정

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | `dsh-cal` 플러그인 활성화 여부입니다. |
| `readOnly` | `boolean` | `true` | 읽기 전용 3개 도구만 노출하고 `tools/pre-execute`에서 쓰기를 차단합니다. |
| `defaultTimeZone` | `string` | `Asia/Shanghai` | 로컬 `.ics` 또는 CalDAV 조회에 사용할 기본 IANA 시간대입니다. |
| `maxSummaryBytes` | `number` | `8192` | 모델에 반환할 일정 요약의 최대 바이트 한도입니다. |

자세한 옵션은 [docs/configuration.md](docs/configuration.md)를 참고하세요.

## 생태계 연동 및 보안 경계

- **자격 증명 격리 및 SSRF 방어**: CalDAV 자격 증명은 `dsh-keyseam`(`perrylinkSecret`)을 통해 호스트 측에서 해결되며 SSRF 검사를 적용합니다.
- **Fail-Closed 쓰기 제어**: 승인이 거부되거나 불가하면 일정 변경을 즉시 중단합니다.

## 개발 및 라이선스

```bash
pnpm run check
```

타입 검사, 빌드, 단위 테스트, `G1–G8` 게이트 및 11개 언어 README 동기화 검사를 실행합니다. [docs/MARKET-en.md](docs/MARKET-en.md)와 [LICENSE](LICENSE)를 참고하세요.
