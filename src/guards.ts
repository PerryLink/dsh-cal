import { isIP } from 'node:net'
import { CalBridgeError, type ApprovalGate, type CalendarEventRecord } from './contracts.js'

/** CLDR Windows-to-IANA timezone mapping to prevent Exchange/Outlook ICS drift. */
export const WINDOWS_TO_IANA_TZ: Readonly<Record<string, string>> = {
  'China Standard Time': 'Asia/Shanghai',
  'Taipei Standard Time': 'Asia/Taipei',
  'Singapore Standard Time': 'Asia/Singapore',
  'Tokyo Standard Time': 'Asia/Tokyo',
  'Korea Standard Time': 'Asia/Seoul',
  'UTC': 'Etc/UTC',
  'GMT Standard Time': 'Europe/London',
  'W. Europe Standard Time': 'Europe/Berlin',
  'Central Europe Standard Time': 'Europe/Budapest',
  'Eastern Standard Time': 'America/New_York',
  'Central Standard Time': 'America/Chicago',
  'Mountain Standard Time': 'America/Denver',
  'Pacific Standard Time': 'America/Los_Angeles',
  'India Standard Time': 'Asia/Kolkata',
  'AUS Eastern Standard Time': 'Australia/Sydney',
}

export function mapWindowsToIanaTimeZone(rawTz: string, fallback = 'Asia/Shanghai'): string {
  const trimmed = rawTz.trim().replace(/^"|"$/g, '')
  if (!trimmed) return fallback
  return WINDOWS_TO_IANA_TZ[trimmed] ?? trimmed
}

export function assertSafeCalDavUrl(rawUrl: string): URL {
  const parsed = new URL(rawUrl)
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new CalBridgeError('E_CAL_BLOCKED_SCHEME', `Unsupported CalDAV protocol: ${parsed.protocol}`)
  }
  const host = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, '')
  const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(host)?.[1]
  const ipv4 = mapped ?? (isIP(host) === 4 ? host : undefined)
  if (
    host === 'localhost' ||
    host === '::1' ||
    host === '169.254.169.254' ||
    (ipv4 && (/^(127\.|10\.|0\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(ipv4)))
  ) {
    throw new CalBridgeError('E_CAL_SSRF_BLOCKED', `Blocked internal/metadata CalDAV host: ${host}`)
  }
  return parsed
}

/** 4-gate protection for deleting events (especially with external attendees). */
export async function enforceFourGateDelete(params: {
  readOnly: boolean
  event: CalendarEventRecord | undefined
  requestedUid: string
  sendCancellationNotice: boolean
  ownerEmail?: string
  approval?: ApprovalGate
}): Promise<void> {
  if (params.readOnly) {
    throw new CalBridgeError('E_CAL_READONLY_BLOCKED', 'cal_delete_event is blocked while readOnly=true')
  }
  // Gate 1: Unique exact UID match
  if (!params.event || params.event.uid !== params.requestedUid) {
    throw new CalBridgeError('E_CAL_UID_MISMATCH', `Exact unique UID not found: ${params.requestedUid}`)
  }
  const externalAttendees = params.event.attendees.filter(
    (a) => !params.ownerEmail || a.toLowerCase() !== params.ownerEmail.toLowerCase(),
  )
  // Gate 4: Fail-Closed ctx.approval carrying Gate 2 (summary) & Gate 3 (cancellation notice flag)
  if (!params.approval) {
    throw new CalBridgeError(
      'E_CAL_APPROVAL_REQUIRED',
      'Fail-closed: ctx.approval is required before deleting calendar events.',
    )
  }
  const decision = await params.approval.request({
    action: 'cal_delete_event',
    summary: `Delete "${params.event.summary}" (${params.event.startIso}) [externalAttendees=${externalAttendees.length}, notify=${params.sendCancellationNotice}]`,
    details: {
      uid: params.event.uid,
      summary: params.event.summary,
      startIso: params.event.startIso,
      externalAttendees,
      sendCancellationNotice: params.sendCancellationNotice,
    },
  })
  if (!decision.approved) {
    throw new CalBridgeError('E_CAL_APPROVAL_REJECTED', decision.reason || 'Event deletion rejected by approval gate')
  }
}

export function clampSummary(text: string, maxBytes = 8192): string {
  if (Buffer.byteLength(text, 'utf8') <= maxBytes) return text
  const suffix = '\n...[truncated to <=8 KB budget]'
  return Buffer.from(text, 'utf8').subarray(0, maxBytes - Buffer.byteLength(suffix, 'utf8')).toString('utf8') + suffix
}
