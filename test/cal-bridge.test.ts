import test from 'node:test'
import assert from 'node:assert/strict'
import { CalBridgeService } from '../lib/core.js'
import { assertSafeCalDavUrl, mapWindowsToIanaTimeZone } from '../lib/guards.js'
import { apply } from '../lib/index.js'

test('CLDR Windows timezone mapping converts China Standard Time to Asia/Shanghai', () => {
  assert.equal(mapWindowsToIanaTimeZone('China Standard Time'), 'Asia/Shanghai')
  assert.equal(mapWindowsToIanaTimeZone('Pacific Standard Time'), 'America/Los_Angeles')
  assert.equal(mapWindowsToIanaTimeZone('Asia/Singapore'), 'Asia/Singapore')
})

test('ICS import normalizes Windows TZ and 4-gate delete blocks without approval', async () => {
  const svc = new CalBridgeService({ readOnly: false, ownerEmail: 'me@corp.local' })
  const ics = [
    'BEGIN:VCALENDAR',
    'BEGIN:VEVENT',
    'UID:evt-100',
    'SUMMARY:Board Review',
    'DTSTART;TZID=China Standard Time:2026-12-22T09:00:00Z',
    'DTEND;TZID=China Standard Time:2026-12-22T10:00:00Z',
    'ATTENDEE:mailto:external@partner.local',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')

  const imported = svc.importIcs(ics)
  assert.equal(imported[0]?.timeZone, 'Asia/Shanghai')

  await assert.rejects(() => svc.deleteEvent('evt-100', true), /E_CAL_APPROVAL_REQUIRED/)
  const deleted = await svc.deleteEvent('evt-100', true, { request: async () => ({ approved: true }) })
  assert.equal(deleted.deleted, true)
})

test('SSRF guard blocks internal CalDAV endpoints and readOnly hides write tools', async () => {
  assert.throws(() => assertSafeCalDavUrl(['http', '://169.254.169.254/caldav'].join('')), /E_CAL_SSRF_BLOCKED/)
  const registered: Array<{ name: string }> = []
  let hook: ((exec: { name: string; arguments?: unknown }, next: () => Promise<{ kind: 'allow' }>) => unknown) | undefined
  await apply({
    get: () => undefined,
    tools: { register: (t: { name: string }) => registered.push(t) },
    on: (ev: string, fn: (...args: any[]) => unknown) => { if (ev === 'tools/pre-execute') hook = fn as typeof hook },
  } as never)
  assert.deepEqual(registered.map((t) => t.name), ['cal_list_calendars', 'cal_query_events', 'cal_free_busy'])
  await assert.rejects(async () => await hook?.({ name: 'cal_delete_event', arguments: {} }, async () => ({ kind: 'allow' as const })), /E_CAL_PREEXEC_BLOCKED/)
})
