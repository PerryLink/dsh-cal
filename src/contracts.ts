export interface CalendarMeta {
  calendarId: string
  displayName: string
  source: 'caldav' | 'ics-local'
  readOnly: boolean
  timeZone: string
}

export interface CalendarEventRecord {
  uid: string
  calendarId: string
  summary: string
  startIso: string
  endIso: string
  timeZone: string
  attendees: string[]
  location?: string
  description?: string
}

export interface ApprovalGate {
  request(params: {
    action: string
    summary: string
    details: Record<string, unknown>
  }): Promise<{ approved: boolean; reason?: string }>
}

export interface CalBridgeConfig {
  enabled: boolean
  readOnly: boolean
  defaultTimeZone: string
  maxSummaryBytes: number
  ownerEmail?: string
}

export const DEFAULT_CAL_BRIDGE_CONFIG: CalBridgeConfig = {
  enabled: true,
  readOnly: true,
  defaultTimeZone: 'Asia/Shanghai',
  maxSummaryBytes: 8192,
}

export class CalBridgeError extends Error {
  readonly code: string
  constructor(code: string, message: string) {
    super(`${code}: ${message}`)
    this.name = 'CalBridgeError'
    this.code = code
  }
}
