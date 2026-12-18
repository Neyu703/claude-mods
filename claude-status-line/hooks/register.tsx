import { atom, read, update } from 'claude-code'
import type { EngineInterface, ModelUsage, Register, SessionContextUsage, SessionRateLimit } from 'claude-code'

import type { Gauge, StatusView } from '../types'

type LimitKind = 'five_hour' | 'seven_day'
type LimitReading = { percent: number; resetsAt?: string }

// Context and cost are read locally and cheap; the limits come over the network, so they poll less often.
const LOCAL_REFRESH_MS = 2_000
const LIMIT_POLL_MS = 30_000
const WINDOW_MINUTES: Record<LimitKind, number> = { five_hour: 5 * 60, seven_day: 7 * 24 * 60 }
const LIMIT_KINDS: readonly LimitKind[] = ['five_hour', 'seven_day']
const BAR_CELLS = 8
// Widths (in the band's columns) from which the row has room for the fuller layouts.
const WIDE_COLUMNS = 110
const MEDIUM_COLUMNS = 66

// Synthwave '84 accents; they read on the dark and the light theme alike.
const PINK = '#ff7edb'
const CYAN = '#36f9f6'
const YELLOW = '#fede5d'
const RED = '#fe4450'

const limitReadings: Partial<Record<LimitKind, LimitReading>> = {}

// Summed from turn.step, so it counts from the moment this mod loaded (subagent turns included).
let sessionTokens = 0
let sessionCostUsd: number | undefined
let usdToEur = 0.86
let contextUsage: SessionContextUsage | undefined
let compactThreshold: number | undefined
// 'A' for the work instance (config directory ending in .claude-work), 'P' for the private one.
let instance: 'P' | 'A' = 'P'

const statusView = atom({ plugin: 'status-line', key: 'view' } as const, null, { shape: 'view-3' })

function detectInstance(configDirectory: string | undefined): 'P' | 'A' {
  return /[\\/]\.claude-work[\\/]*$/i.test(configDirectory ?? '') ? 'A' : 'P'
}

function readLimits(rateLimits: readonly SessionRateLimit[]): void {
  for (const kind of LIMIT_KINDS) {
    const window = rateLimits.find(limit => limit.kind === kind)

    if (window !== undefined) {
      limitReadings[kind] = { percent: window.percentUsed, resetsAt: window.resetsAt }
    }
  }
}

// Undocumented endpoint behind /usage: reports the account-wide figures, so other chats count too.
// Any failure (offline, expired token, changed shape) is ignored and the session's own figures stay.
async function pollLiveLimits($: EngineInterface): Promise<void> {
  try {
    const configDirectory: string = (await $.env.get('CLAUDE_CONFIG_DIR')) ?? `${await $.env.get('USERPROFILE')}/.claude`
    const credentials = JSON.parse(await $.fs.read(`${configDirectory}/.credentials.json`))
    const response = await $.http.fetch('https://api.anthropic.com/api/oauth/usage', {
      headers: { Authorization: `Bearer ${credentials.claudeAiOauth.accessToken}`, 'anthropic-beta': 'oauth-2025-04-20' },
    })
    const body = JSON.parse(response.text)

    for (const kind of LIMIT_KINDS) {
      const window = body[kind]

      if (response.ok && typeof window?.utilization === 'number') {
        limitReadings[kind] = { percent: Math.round(window.utilization), resetsAt: window.resets_at ?? undefined }
      }
    }
  } catch {
    // keep the last reading
  }
}

// Each limit moves live through pollLiveLimits and with this session's own responses.
function readGauge(kind: LimitKind): Gauge {
  const reading: LimitReading | undefined = limitReadings[kind]

  if (reading === undefined) {
    return { state: 'unknown' }
  }

  const { percent, resetsAt } = reading
  const windowMinutes: number = WINDOW_MINUTES[kind]

  if (resetsAt === undefined) {
    return { state: 'open', percent }
  }

  if (Date.parse(resetsAt) < Date.now()) {
    return { state: 'reset' }
  }

  const minutesLeft: number = Math.ceil((Date.parse(resetsAt) - Date.now()) / 60_000)

  // Share of the window already elapsed: the pace at which the budget would be used up evenly.
  const elapsedPercent: number = Math.min(100, Math.max(0, Math.round(((windowMinutes - minutesLeft) / windowMinutes) * 100)))

  // Burning faster than time flows: pausing this long lets the elapsed time catch up with the used budget.
  const chillMinutes: number = Math.ceil((percent / 100) * windowMinutes - (windowMinutes - minutesLeft))

  return { state: 'running', percent, elapsedPercent, minutesLeft, chillMinutes: Math.max(0, chillMinutes) }
}

function formatLimit(gauge: Gauge): string {
  switch (gauge.state) {
    case 'unknown':
      return '–'
    case 'reset':
      return 'reset'
    case 'open':
      return `${gauge.percent}%`
    case 'running': {
      const chillText: string = gauge.chillMinutes > 0 ? ` chill ${formatDuration(gauge.chillMinutes)}` : ''

      return `${gauge.percent}/${gauge.elapsedPercent} ~${formatDuration(gauge.minutesLeft)}${chillText}`
    }
  }
}

// 90 -> "1:30", 4500 -> "3d 3h"
function formatDuration(minutes: number): string {
  if (minutes >= 24 * 60) {
    return `${Math.floor(minutes / (24 * 60))}d ${Math.floor((minutes % (24 * 60)) / 60)}h`
  }

  return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`
}

// 1234 -> "1,2k", 1500000 -> "1,5M"
function formatTokens(count: number): string {
  if (count >= 1_000_000) {
    return `${(count / 1_000_000).toFixed(1).replace('.', ',')}M`
  }

  if (count >= 1_000) {
    return `${(count / 1_000).toFixed(1).replace('.', ',')}k`
  }

  return String(count)
}

function formatEur(usd: number): string {
  return `${(usd * usdToEur).toFixed(2).replace('.', ',')} €`
}

// The engine's own threshold (CLAUDE_AUTOCOMPACT_PCT_OVERRIDE, settings, model window), so nothing is recomputed here.
async function readCompactThreshold($: EngineInterface): Promise<void> {
  const usage = await $.session.usage({ breakdown: 'summary' })
  compactThreshold = usage.context.breakdown?.autoCompactThreshold
}

function addUsage(usage: ModelUsage): void {
  sessionTokens += usage.input_tokens + usage.cache_creation_input_tokens + usage.cache_read_input_tokens + usage.output_tokens
}

// Context fill is measured against the point where auto-compact runs (the window if it is off).
function readView(): StatusView {
  return {
    instance,
    limit: readGauge('five_hour'),
    week: readGauge('seven_day'),
    contextTokens: contextUsage?.tokens,
    contextLimit: compactThreshold ?? contextUsage?.window ?? 0,
    costText: sessionCostUsd === undefined ? '– €' : formatEur(sessionCostUsd),
    sessionTokens,
  }
}

function contextPercent(view: StatusView): number | undefined {
  return view.contextTokens === undefined || view.contextLimit <= 0 ? undefined : Math.round((view.contextTokens / view.contextLimit) * 100)
}

function formatContext(view: StatusView): string {
  const percent: number | undefined = contextPercent(view)

  if (view.contextTokens === undefined || percent === undefined) {
    return `–/${formatTokens(view.contextLimit)}`
  }

  return `${formatTokens(view.contextTokens)}/${formatTokens(view.contextLimit)} ${percent}%`
}

function formatStatus(view: StatusView): string {
  const week: string[] = view.week.state === 'unknown' ? [] : [`7d ${formatLimit(view.week)}`]

  return [`[${view.instance}]`, formatLimit(view.limit), ...week, view.costText, `${formatTokens(view.sessionTokens)} Tok`, `Ctx ${formatContext(view)}`].join(' · ')
}

// Filled and hollow segments: they stay apart in the app's proportional font, unlike line characters.
function barParts(percent: number): { filled: string; rest: string } {
  const filledCells: number = Math.min(BAR_CELLS, Math.max(0, Math.round((percent / 100) * BAR_CELLS)))

  return { filled: '▰'.repeat(filledCells), rest: '▱'.repeat(BAR_CELLS - filledCells) }
}

function limitColor(gauge: Gauge): string {
  if (gauge.state !== 'running' && gauge.state !== 'open') {
    return CYAN
  }

  if (gauge.percent >= 90) {
    return RED
  }

  return gauge.state === 'running' && gauge.chillMinutes > 0 ? YELLOW : CYAN
}

function instanceColor(view: StatusView): string {
  return view.instance === 'A' ? YELLOW : PINK
}

function contextColor(percent: number): string {
  if (percent >= 95) {
    return RED
  }

  return percent >= 80 ? YELLOW : PINK
}

// Rate limits are left to the poll and session.measure: the session's own figure can be older than the polled one.
async function readLiveUsage($: EngineInterface): Promise<void> {
  const usage = await $.session.usage()
  contextUsage = usage.context
  sessionCostUsd = usage.cost?.usd ?? sessionCostUsd
}

async function refreshStatus($: EngineInterface): Promise<void> {
  await update($, statusView, () => readView())
}

export const register: Register = (on, options) => {
  usdToEur = Number(options.usdToEur) || usdToEur

  // Same text as the status line, for sessions that run hooks but do not draw it (e.g. Projects).
  on('command.run', { command: 'limit' }, async $ => {
    await pollLiveLimits($)

    return { text: formatStatus(readView()) }
  })

  // Drawn as a row above the message box: the app's own status slot gets squeezed and truncated.
  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const view = await read($, statusView)

    if (e.props.hasSurvey || view === null) {
      return next(e)
    }

    const { Box, Text } = $.ui.resolve(e)
    const fill = contextPercent(view)
    const isWide: boolean = e.props.bodyColumns >= WIDE_COLUMNS
    const isMedium: boolean = e.props.bodyColumns >= MEDIUM_COLUMNS

    const bar = (percent: number, color: string) => {
      const parts = barParts(percent)

      return (
        <Box>
          <Text color={color}>{parts.filled}</Text>
          <Text dimColor>{parts.rest}</Text>
        </Box>
      )
    }

    const limit = (label: string, gauge: Gauge, hasDetails: boolean) => {
      const percent: number | undefined = gauge.state === 'running' || gauge.state === 'open' ? gauge.percent : undefined

      return (
        <Box gap={1}>
          <Text dimColor>{label}</Text>
          {isWide && percent !== undefined && bar(percent, limitColor(gauge))}
          <Text color={limitColor(gauge)}>{percent === undefined ? formatLimit(gauge) : `${percent} %`}</Text>
          {hasDetails && gauge.state === 'running' && <Text dimColor>↻ {formatDuration(gauge.minutesLeft)}</Text>}
          {hasDetails && gauge.state === 'running' && gauge.chillMinutes > 0 && (
            <Text color={YELLOW}>⏸ {formatDuration(gauge.chillMinutes)}</Text>
          )}
        </Box>
      )
    }

    return (
      <Box width="100%" justifyContent="space-between" flexWrap="wrap" columnGap={2}>
        <Box columnGap={isMedium ? 4 : 2} flexWrap="wrap">
          <Text bold color={instanceColor(view)}>[{view.instance}]</Text>
          {limit('5h', view.limit, isMedium)}
          {view.week.state !== 'unknown' && limit('7d', view.week, isWide)}
          <Box gap={1}>
            <Text dimColor>Ctx</Text>
            {isWide && fill !== undefined && bar(fill, contextColor(fill))}
            <Text color={contextColor(fill ?? 0)}>{fill === undefined ? '–' : `${fill} %`}</Text>
          </Box>
        </Box>
        <Box gap={1}>
          <Text dimColor>{view.costText}</Text>
          {isWide && view.sessionTokens > 0 && <Text dimColor>· {formatTokens(view.sessionTokens)} Tok</Text>}
        </Box>
      </Box>
    )
  })

  on('session.start', async ($, e, next) => {
    instance = detectInstance(await $.env.get('CLAUDE_CONFIG_DIR'))
    await $.command.register({ name: 'limit', description: 'Show the status line values as text' })
    const usage = await $.session.usage()
    readLimits(usage.rateLimits)
    contextUsage = usage.context
    sessionCostUsd = usage.cost?.usd
    await readCompactThreshold($)
    await pollLiveLimits($)
    await refreshStatus($)
    // Clears the entry earlier versions left in the app's status slot.
    $.ui.status(undefined)
    $.clock.every(LOCAL_REFRESH_MS, async () => {
      await readLiveUsage($)
      await refreshStatus($)
    })
    $.clock.every(LIMIT_POLL_MS, async () => {
      await pollLiveLimits($)
      await refreshStatus($)
    })

    return next(e)
  })

  on('session.measure', async ($, e, next) => {
    readLimits(e.rateLimits)
    contextUsage = e.context
    sessionCostUsd = e.cost?.usd ?? sessionCostUsd
    await refreshStatus($)

    return next(e)
  })

  // One step is one model request, subagents included, so tokens move while a turn still runs.
  on('turn.step', async function* ($, e, next) {
    const result = yield* next(e)

    if (result.usage !== null) {
      addUsage(result.usage)
    }

    await readLiveUsage($)
    await refreshStatus($)

    return result
  })

  on('turn.complete', async ($, e, next) => {
    await readCompactThreshold($)
    await refreshStatus($)

    return next(e)
  })
}
