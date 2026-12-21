import { randomUUID } from 'node:crypto'
import {
  CalBridgeError,
  DEFAULT_CAL_BRIDGE_CONFIG,
  type ApprovalGate,
  type CalBridgeConfig,
  type CalendarEventRecord,
  type CalendarMeta,
} from './contracts.js'
import { enforceFourGateDelete, mapWindowsToIanaTimeZone } from './guards.js'

export class CalBridgeService {
  readonly #config: CalBridgeConfig
  readonly #calendars = new Map<string, CalendarMeta>()
  readonly #events = new Map<string, CalendarEventRecord>()

  constructor(config: Partial<CalBridgeConfig> = {}) {
    this.#config = { ...DEFAULT_CAL_BRIDGE_CONFIG, ...config }
    this.#calendars.set('primary', {
      calendarId: 'primary',
      displayName: 'Primary Calendar',
      source: 'ics-local',
      readOnly: this.#config.readOnly,
      timeZone: this.#config.defaultTimeZone,
    })
  }

  listCalendars(): CalendarMeta[] {
    return [...this.#calendars.values()]
  }

  importIcs(icsText: string, calendarId = 'primary'): CalendarEventRecord[] {
    const blocks = icsText.split(/BEGIN:VEVENT/i).slice(1)
    const imported: CalendarEventRecord[] = []
    for (const block of blocks) {
      const body = block.split(/END:VEVENT/i)[0] ?? ''
      const getField = (name: string) => new RegExp(`^${name}(?:;[^:]*)?:(.*)$`, 'mi').exec(body)?.[1]?.trim() ?? ''
      const tzMatch = /^DTSTART;TZID=([^:]+):/mi.exec(body)?.[1] ?? this.#config.defaultTimeZone
      const attendees = [...body.matchAll(/^ATTENDEE[^:]*:(?:mailto:)?([^\r\n]+)/gmi)].map((m) => m[1]!.trim())
      const record: CalendarEventRecord = {
        uid: getField('UID') || `ics-${randomUUID().slice(0, 8)}`,
        calendarId,
        summary: getField('SUMMARY') || '(Untitled)',
        startIso: getField('DTSTART'),
        endIso: getField('DTEND'),
        timeZone: mapWindowsToIanaTimeZone(tzMatch, this.#config.defaultTimeZone),
        attendees,
        location: getField('LOCATION') || undefined,
      }
      this.#events.set(record.uid, record)
      imported.push(record)
    }
    return imported
  }

  queryEvents(params: { calendarId?: string; keyword?: string } = {}): CalendarEventRecord[] {
    const kw = params.keyword?.trim().toLowerCase() ?? ''
    return [...this.#events.values()].filter((ev) => {
      if (params.calendarId && ev.calendarId !== params.calendarId) return false
      if (kw && !ev.summary.toLowerCase().includes(kw)) return false
      return true
    })
  }

  freeBusy(startIso: string, endIso: string) {
    const startMs = Date.parse(startIso)
    const endMs = Date.parse(endIso)
    const busy = [...this.#events.values()]
      .filter((ev) => {
        const s = Date.parse(ev.startIso)
        const e = Date.parse(ev.endIso)
        return Number.isFinite(s) && Number.isFinite(e) && s < endMs && e > startMs
      })
      .map((ev) => ({ uid: ev.uid, startIso: ev.startIso, endIso: ev.endIso }))
    return { startIso, endIso, busySlots: busy, isFree: busy.length === 0 }
  }

  async createEvent(
    input: Omit<CalendarEventRecord, 'uid'> & { uid?: string },
    approval?: ApprovalGate,
  ): Promise<CalendarEventRecord> {
    if (this.#config.readOnly) {
      throw new CalBridgeError('E_CAL_READONLY_BLOCKED', 'cal_create_event is blocked while readOnly=true')
    }
    if (!approval) {
      throw new CalBridgeError('E_CAL_APPROVAL_REQUIRED', 'Fail-closed: ctx.approval required to create event')
    }
    const decision = await approval.request({
      action: 'cal_create_event',
      summary: `Create event "${input.summary}" (${input.startIso})`,
      details: { ...input },
    })
    if (!decision.approved) {
      throw new CalBridgeError('E_CAL_APPROVAL_REJECTED', decision.reason || 'Event creation rejected')
    }
    const record: CalendarEventRecord = {
      ...input,
      uid: input.uid ?? `cal-${randomUUID().slice(0, 8)}`,
      timeZone: mapWindowsToIanaTimeZone(input.timeZone, this.#config.defaultTimeZone),
    }
    this.#events.set(record.uid, record)
    return record
  }

  async updateEvent(
    uid: string,
    patch: Partial<Omit<CalendarEventRecord, 'uid'>>,
    approval?: ApprovalGate,
  ): Promise<CalendarEventRecord> {
    if (this.#config.readOnly) {
      throw new CalBridgeError('E_CAL_READONLY_BLOCKED', 'cal_update_event is blocked while readOnly=true')
    }
    const existing = this.#events.get(uid)
    if (!existing) throw new CalBridgeError('E_CAL_NOT_FOUND', `Event UID not found: ${uid}`)
    if (!approval) {
      throw new CalBridgeError('E_CAL_APPROVAL_REQUIRED', 'Fail-closed: ctx.approval required to update event')
    }
    const decision = await approval.request({
      action: 'cal_update_event',
      summary: `Update event "${existing.summary}" (${uid})`,
      details: { uid, patch },
    })
    if (!decision.approved) {
      throw new CalBridgeError('E_CAL_APPROVAL_REJECTED', decision.reason || 'Event update rejected')
    }
    const updated: CalendarEventRecord = {
      ...existing,
      ...patch,
      timeZone: mapWindowsToIanaTimeZone(patch.timeZone ?? existing.timeZone, this.#config.defaultTimeZone),
    }
    this.#events.set(uid, updated)
    return updated
  }

  async deleteEvent(uid: string, sendCancellationNotice = false, approval?: ApprovalGate) {
    const existing = this.#events.get(uid)
    await enforceFourGateDelete({
      readOnly: this.#config.readOnly,
      event: existing,
      requestedUid: uid,
      sendCancellationNotice,
      ownerEmail: this.#config.ownerEmail,
      approval,
    })
    this.#events.delete(uid)
    return { deleted: true, uid, sendCancellationNotice }
  }
}
