import { atom, read, update } from 'claude-code'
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

const statusText = atom({ plugin: 'status-line', key: 'text' } as const, '')

function readFiveHour(rateLimits: readonly SessionRateLimit[]): void {
  const window = rateLimits.find(limit => limit.kind === 'five_hour')

  if (window !== undefined) {
    fiveHourReading = { percent: window.percentUsed, resetsAt: window.resetsAt, readAt: Date.now() }
  }
}

// Undocumented endpoint behind /usage: reports the account-wide 5h figure, so other chats count too.
// Any failure (offline, expired token, changed shape) is ignored and the session's own figures stay.
async function pollLiveFiveHour($: EngineInterface): Promise<void> {
  try {
    const configDirectory: string = (await $.env.get('CLAUDE_CONFIG_DIR')) ?? `${await $.env.get('USERPROFILE')}/.claude`
    const credentials = JSON.parse(await $.fs.read(`${configDirectory}/.credentials.json`))
    const response = await $.http.fetch('https://api.anthropic.com/api/oauth/usage', {
      headers: { Authorization: `Bearer ${credentials.claudeAiOauth.accessToken}`, 'anthropic-beta': 'oauth-2025-04-20' },
    })
    const fiveHour = JSON.parse(response.text).five_hour

    if (response.ok && typeof fiveHour?.utilization === 'number') {
      fiveHourReading = { percent: Math.round(fiveHour.utilization), resetsAt: fiveHour.resets_at ?? undefined, readAt: Date.now() }
    }
  } catch {
    // keep the last reading
  }
}

// The limit moves live through pollLiveFiveHour and with this session's own responses.
function formatLimit(): string {
  if (fiveHourReading === undefined) {
    return '–'
  }

  if (fiveHourReading.resetsAt !== undefined && Date.parse(fiveHourReading.resetsAt) < Date.now()) {
    return 'reset'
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

function formatStatus(): string {
  return [formatLimit(), formatCost()].join(' · ')
}

async function refreshStatus($: EngineInterface): Promise<void> {
  await update($, statusText, () => formatStatus())
}

export const register: Register = (on, options) => {
  usdToEur = Number(options.usdToEur) || usdToEur

  // Same text as the status line, for sessions that run hooks but do not draw it (e.g. Projects).
  on('command.run', { command: 'limit' }, async $ => {
    await pollLiveFiveHour($)

    return { text: formatStatus() }
  })

  // Drawn as a row above the message box: the app's own status slot gets squeezed and truncated.
  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const text = await read($, statusText)

    if (e.props.hasSurvey || text === '') {
      return next(e)
    }

    const { Text } = $.ui.resolve(e)

    return <Text dimColor>{text}</Text>
  })

  on('session.start', async ($, e, next) => {
    await $.command.register({ name: 'limit', description: 'Show the status line values as text' })
    const usage = await $.session.usage()
    readFiveHour(usage.rateLimits)
    contextUsage = usage.context
    sessionCostUsd = usage.cost?.usd
    await readCompactThreshold($)
    await pollLiveFiveHour($)
    await refreshStatus($)
    // Clears the entry earlier versions left in the app's status slot.
    $.ui.status(undefined)
    $.clock.every(REFRESH_INTERVAL_MS, async () => {
      await pollLiveFiveHour($)
      await refreshStatus($)
    })

    return next(e)
  })

  on('session.measure', async ($, e, next) => {
    readFiveHour(e.rateLimits)
    contextUsage = e.context
    sessionCostUsd = e.cost?.usd ?? sessionCostUsd
    await refreshStatus($)

    return next(e)
  })

  on('turn.complete', async ($, e, next) => {
    if (e.usage !== undefined) {
      addUsage(e.usage)
    }

    await readCompactThreshold($)
    await refreshStatus($)

    return next(e)
  })
}
