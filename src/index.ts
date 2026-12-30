import { defineTool as baseDefineTool, type InferArgs, type ParameterSchemaSpec, type ToolDefinition, type ValueSchemaSpec } from '@deepseek-ai/dsh-tools'
import type { Context } from '@deepseek-ai/cordis'
import {
  CalBridgeError,
  DEFAULT_CAL_BRIDGE_CONFIG,
  type ApprovalGate,
  type CalBridgeConfig,
} from './contracts.js'
import { CalBridgeService } from './core.js'
import { clampSummary } from './guards.js'
import { formatSetupHintText, toStructuredSetupHint, type SetupHintPayload } from './internal/setup-hint.js'
import { isFiberLive } from '@perrylink/dsh-core/runtime/lifecycle'

export * from './contracts.js'
export * from './core.js'
export * from './guards.js'

type TextBlock = { type: 'text'; text: string }

function defineTool<S extends ParameterSchemaSpec, R>(options: {
  name: string
  description: string
  parameters: S
  output: { schema: ValueSchemaSpec; render: (args: InferArgs<S>, value: any) => TextBlock[] }
  isConcurrencySafe?: (args: InferArgs<S>) => boolean
  execute: (args: InferArgs<S>, exec?: any) => Promise<R>
}): ToolDefinition {
  return baseDefineTool(options as never)
}

export const name = 'dsh-cal'
export const inject = ['tools'] as const

export interface CalBridgeContext extends Context {
  approval?: ApprovalGate
}

const WRITE_TOOLS = new Set(['cal_create_event', 'cal_update_event', 'cal_delete_event'])
const text = (v: string) => [{ type: 'text' as const, text: clampSummary(v) }]

const SETUP_HINT_SCHEMA: ValueSchemaSpec = {
  type: 'object',
  additionalProperties: false,
  properties: {
    code: { type: 'string' },
    summary: { type: 'string' },
    nextAction: { type: 'string' },
    yamlSnippet: { type: 'string' },
    docUrl: { type: 'string' },
  },
}

const CALENDAR_META_SCHEMA: ValueSchemaSpec = {
  type: 'object',
  additionalProperties: false,
  properties: {
    calendarId: { type: 'string' },
    displayName: { type: 'string' },
    source: { type: 'string' },
    readOnly: { type: 'boolean' },
    timeZone: { type: 'string' },
  },
}

const EVENT_RECORD_SCHEMA: ValueSchemaSpec = {
  type: 'object',
  additionalProperties: false,
  properties: {
    uid: { type: 'string' },
    calendarId: { type: 'string' },
    summary: { type: 'string' },
    startIso: { type: 'string' },
    endIso: { type: 'string' },
    timeZone: { type: 'string' },
    attendees: { type: 'array', items: { type: 'string' } },
    location: { type: 'string' },
  },
}

export function createTools(service: CalBridgeService, config: CalBridgeConfig, approval?: ApprovalGate) {
  const listCalendars = defineTool({
    name: 'cal_list_calendars',
    description: 'List configured CalDAV and local ICS calendars.',
    parameters: {},
    isConcurrencySafe: () => true,
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          calendars: { type: 'array', items: CALENDAR_META_SCHEMA },
          setupHint: SETUP_HINT_SCHEMA,
        },
      },
      render: (_a, v: { calendars: unknown[]; setupHint?: SetupHintPayload }) =>
        text(v.calendars.length > 0 ? `${v.calendars.length} calendar(s).` : (v.setupHint ? formatSetupHintText(v.setupHint) : '0 calendar(s).')),
    },
    async execute() {
      const calendars = service.listCalendars()
      if (calendars.length === 0) {
        return {
          calendars,
          setupHint: toStructuredSetupHint({
            code: 'E_CAL_NO_CALENDARS',
            summary: '当前尚未挂载任何 CalDAV 或本地 ICS 日历。',
            nextAction: '先配置本地 ICS 日历或配合 dsh-keyseam 添加 CalDAV 凭据后再查询日程。',
            yamlSnippet: 'dsh plugin --profile <name> add dsh-keyseam',
          }),
        }
      }
      return { calendars }
    },
  })

  const queryEvents = defineTool({
    name: 'cal_query_events',
    description: 'Query calendar events with Windows-to-IANA normalized timezones.',
    parameters: { calendarId: { type: 'string' }, keyword: { type: 'string' } },
    isConcurrencySafe: () => true,
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          events: { type: 'array', items: EVENT_RECORD_SCHEMA },
        },
      },
      render: (_a, v: { events: unknown[] }) => text(`Found ${v.events.length} event(s).`),
    },
    async execute(args) { return { events: service.queryEvents(args) } },
  })

  const freeBusy = defineTool({
    name: 'cal_free_busy',
    description: 'Check free/busy slots in an ISO time window.',
    parameters: { startIso: { type: 'string', required: true }, endIso: { type: 'string', required: true } },
    isConcurrencySafe: () => true,
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          startIso: { type: 'string' },
          endIso: { type: 'string' },
          busySlots: {
            type: 'array',
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                uid: { type: 'string' },
                startIso: { type: 'string' },
                endIso: { type: 'string' },
              },
            },
          },
          isFree: { type: 'boolean' },
        },
      },
      render: (_a, v: { isFree: boolean }) => text(`Window free=${v.isFree}`),
    },
    async execute(args) { return service.freeBusy(args.startIso, args.endIso) },
  })

  const createEvent = defineTool({
    name: 'cal_create_event',
    description: 'Create a calendar event (requires readOnly=false and ctx.approval).',
    parameters: {
      calendarId: { type: 'string', required: true },
      summary: { type: 'string', required: true },
      startIso: { type: 'string', required: true },
      endIso: { type: 'string', required: true },
      timeZone: { type: 'string' },
      attendees: { type: 'array', items: { type: 'string' } },
    },
    output: { schema: EVENT_RECORD_SCHEMA, render: (_a, v: { uid: string }) => text(`Created event ${v.uid}`) },
    async execute(args) {
      return service.createEvent(
        {
          calendarId: args.calendarId,
          summary: args.summary,
          startIso: args.startIso,
          endIso: args.endIso,
          timeZone: args.timeZone ?? config.defaultTimeZone,
          attendees: args.attendees ?? [],
        },
        approval,
      )
    },
  })

  const updateEvent = defineTool({
    name: 'cal_update_event',
    description: 'Update an existing calendar event by UID (requires readOnly=false and ctx.approval).',
    parameters: {
      uid: { type: 'string', required: true },
      summary: { type: 'string' },
      startIso: { type: 'string' },
      endIso: { type: 'string' },
    },
    output: { schema: EVENT_RECORD_SCHEMA, render: (_a, v: { uid: string }) => text(`Updated event ${v.uid}`) },
    async execute(args) { return service.updateEvent(args.uid, args, approval) },
  })

  const deleteEvent = defineTool({
    name: 'cal_delete_event',
    description: 'Delete a calendar event using 4-gate external-attendee protection and Fail-Closed ctx.approval.',
    parameters: { uid: { type: 'string', required: true }, sendCancellationNotice: { type: 'boolean' } },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          deleted: { type: 'boolean' },
          uid: { type: 'string' },
          sendCancellationNotice: { type: 'boolean' },
        },
      },
      render: (_a, v: { uid: string }) => text(`Deleted event ${v.uid}`),
    },
    async execute(args) { return service.deleteEvent(args.uid, Boolean(args.sendCancellationNotice), approval) },
  })

  return config.readOnly
    ? [listCalendars, queryEvents, freeBusy]
    : [listCalendars, queryEvents, freeBusy, createEvent, updateEvent, deleteEvent]
}

export async function apply(
  ctx: CalBridgeContext,
  rawConfig: Partial<CalBridgeConfig> = {},
): Promise<void> {
  if (!isFiberLive(ctx)) return
  const fiber = (ctx as { fiber?: { isDisposed?: boolean; signal?: AbortSignal } }).fiber
  const config: CalBridgeConfig = { ...DEFAULT_CAL_BRIDGE_CONFIG, ...rawConfig }
  const service = new CalBridgeService(config)
  if (!config.enabled) return

  ctx.on?.('tools/pre-execute', async (exec, next) => {
    if (fiber?.isDisposed || fiber?.signal?.aborted) return next()
    if (exec.name && WRITE_TOOLS.has(exec.name) && config.readOnly) {
      throw new CalBridgeError(
        'E_CAL_PREEXEC_BLOCKED',
        formatSetupHintText({
          code: 'E_CAL_PREEXEC_BLOCKED',
          summary: `tools/pre-execute blocked ${exec.name} in readOnly mode.`,
          nextAction: '在 dsh-cal 配置中设置 readOnly: false 并重启 profile，再通过审批执行日程写入。',
          yamlSnippet: 'config:\n  readOnly: false',
        }),
      )
    }
    return next()
  })

  const registerAll = (): (() => void) => {
    const disposers: Array<() => void> = []
    for (const tool of createTools(service, config, ctx.get('approval'))) {
      const dispose = ctx.tools.register(tool)
      if (typeof dispose === 'function') disposers.push(dispose)
    }
    return () => {
      for (const dispose of disposers.reverse()) dispose()
    }
  }
  if (typeof ctx.effect === 'function') ctx.effect(registerAll, 'dsh-cal: tools')
  else registerAll()
}
