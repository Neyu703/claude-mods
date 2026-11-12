import type { EngineInterface, ModelUsage, Register, SessionContextUsage, SessionRateLimit } from 'claude-code'

type LimitReading = { percent: number; resetsAt?: string; readAt: number }

const REFRESH_INTERVAL_MS = 60_000
const WINDOW_MINUTES = 300

let fiveHourReading: LimitReading | undefined

// Summed from turn.complete, so it counts from the moment this mod loaded (subagent turns included).
let sessionTokens = 0
let sessionCostUsd: number | undefined
let usdToEur = 0.86
let contextUsage: SessionContextUsage | undefined
let compactThreshold: number | undefined

function readFiveHour(rateLimits: readonly SessionRateLimit[]): void {
  const window = rateLimits.find(limit => limit.kind === 'five_hour')

  if (window !== undefined) {
    fiveHourReading = { percent: window.percentUsed, resetsAt: window.resetsAt, readAt: Date.now() }
  }
}

// The limit only moves with this session's own responses; other chats' usage shows up with the next one.
function formatLimit(): string {
  if (fiveHourReading === undefined) {
    return '–'
  }

  if (fiveHourReading.resetsAt !== undefined && Date.parse(fiveHourReading.resetsAt) < Date.now()) {
    return 'zurückgesetzt'
  }

  if (fiveHourReading.resetsAt === undefined) {
    return `${fiveHourReading.percent}%`
  }

  const minutesLeft: number = Math.ceil((Date.parse(fiveHourReading.resetsAt) - Date.now()) / 60_000)

  // Share of the 5h window already elapsed: the pace at which the budget would be used up evenly.
  const elapsedPercent: number = Math.min(100, Math.max(0, Math.round(((WINDOW_MINUTES - minutesLeft) / WINDOW_MINUTES) * 100)))

  // Burning faster than time flows: pausing this long lets the elapsed time catch up with the used budget.
  const chillMinutes: number = Math.ceil((fiveHourReading.percent / 100) * WINDOW_MINUTES - (WINDOW_MINUTES - minutesLeft))
  const chillText: string = chillMinutes > 0 ? ` chill ${formatDuration(chillMinutes)}` : ''

  return `${fiveHourReading.percent}/${elapsedPercent} ~${formatDuration(minutesLeft)}${chillText}`
}

function formatDuration(minutes: number): string {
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

// Live fill of the context window against the point where auto-compact runs (window if it is off): "Ctx 31k/60k 52%".
function formatContext(): string {
  const limit: number = compactThreshold ?? contextUsage?.window ?? 0

  if (contextUsage?.tokens === undefined || limit <= 0) {
    return `Ctx –/${formatTokens(limit)}`
  }

  return `Ctx ${formatTokens(contextUsage.tokens)}/${formatTokens(limit)} ${Math.round((contextUsage.tokens / limit) * 100)}%`
}

// The engine's own threshold (CLAUDE_AUTOCOMPACT_PCT_OVERRIDE, settings, model window), so nothing is recomputed here.
async function readCompactThreshold($: EngineInterface): Promise<void> {
  const usage = await $.session.usage({ breakdown: 'summary' })
  compactThreshold = usage.context.breakdown?.autoCompactThreshold
}

function formatCost(): string {
  const costText: string = sessionCostUsd === undefined ? '– €' : formatEur(sessionCostUsd)

  return `${costText} · ${formatTokens(sessionTokens)} Tok · ${formatContext()}`
}

function addUsage(usage: ModelUsage): void {
  sessionTokens += usage.input_tokens + usage.cache_creation_input_tokens + usage.cache_read_input_tokens + usage.output_tokens
}

function refreshStatus($: EngineInterface): void {
  $.ui.status([formatLimit(), formatCost()].join(' · '))
}

export const register: Register = (on, options) => {
  usdToEur = Number(options.usdToEur) || usdToEur

  on('session.start', async ($, e, next) => {
    const usage = await $.session.usage()
    readFiveHour(usage.rateLimits)
    contextUsage = usage.context
    sessionCostUsd = usage.cost?.usd
    await readCompactThreshold($)
    refreshStatus($)
    $.clock.every(REFRESH_INTERVAL_MS, () => refreshStatus($))

    return next(e)
  })

  on('session.measure', ($, e, next) => {
    readFiveHour(e.rateLimits)
    contextUsage = e.context
    sessionCostUsd = e.cost?.usd ?? sessionCostUsd
    refreshStatus($)

    return next(e)
  })

  on('turn.complete', async ($, e, next) => {
    if (e.usage !== undefined) {
      addUsage(e.usage)
    }

    await readCompactThreshold($)
    refreshStatus($)

    return next(e)
  })
}
