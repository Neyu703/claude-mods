import type { EngineInterface, ModelUsage, Register, SessionRateLimit } from 'claude-code'

type LimitReading = { percent: number; resetsAt?: string; readAt: number }

const REFRESH_INTERVAL_MS = 60_000
const TOUCHING_TOOLS = ['Read', 'Edit', 'Write'] as const

// Git top-level path -> repo folder name, in the order the repos were first touched.
const touchedRepos = new Map<string, string>()
let fiveHourReading: LimitReading | undefined

// Summed from turn.complete, so it counts from the moment this mod loaded (subagent turns included).
let sessionTokens = 0
let sessionCostUsd: number | undefined
let lastSeenCostUsd: number | undefined
let monthCostUsd = 0
let usdToEur = 0.86
let monthlyPriceEur = 0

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

  return `${fiveHourReading.percent}% ~${Math.floor(minutesLeft / 60)}:${String(minutesLeft % 60).padStart(2, '0')}`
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

function monthKey(): string {
  return `month:${new Date().toISOString().slice(0, 7)}`
}

// Adds this session's new cost to the month's total, which is shared by all sessions through the store.
async function bookCost($: EngineInterface, currentCostUsd: number | undefined): Promise<void> {
  if (currentCostUsd === undefined) {
    return
  }

  sessionCostUsd = currentCostUsd

  if (lastSeenCostUsd !== undefined && currentCostUsd > lastSeenCostUsd) {
    const stored = Number((await $.store.get(monthKey())) ?? 0)
    monthCostUsd = stored + (currentCostUsd - lastSeenCostUsd)
    await $.store.set(monthKey(), monthCostUsd)
  }

  lastSeenCostUsd = currentCostUsd
}

// "4,6×" when the price is known (API value / subscription price), else the plain amount.
function formatMonth(): string {
  if (monthlyPriceEur <= 0) {
    return `Monat ${formatEur(monthCostUsd)}`
  }

  return `${((monthCostUsd * usdToEur) / monthlyPriceEur).toFixed(1).replace('.', ',')}×`
}

function formatCost(): string {
  const costText: string = sessionCostUsd === undefined ? '– €' : formatEur(sessionCostUsd)

  return `${costText} · ${formatTokens(sessionTokens)} Tok · ${formatMonth()}`
}

function addUsage(usage: ModelUsage): void {
  sessionTokens += usage.input_tokens + usage.cache_creation_input_tokens + usage.cache_read_input_tokens + usage.output_tokens
}

// "## main...origin/main [ahead 1]" -> "main"
function parseBranch(headerLine: string): string {
  return headerLine.replace(/^## /, '').split('...')[0].split(' [')[0]
}

async function formatRepo($: EngineInterface, topLevel: string, name: string): Promise<string> {
  const status = await $.process.run(['git', '-C', topLevel, 'status', '--porcelain', '-b'])
  const lines: string[] = status.stdout.split('\n').filter(line => line.length > 0)

  return `${name} (${parseBranch(lines[0] ?? '')}, ${lines.length - 1})`
}

async function refreshStatus($: EngineInterface): Promise<void> {
  const repoSegments: string[] = await Promise.all(
    [...touchedRepos].map(([topLevel, name]) => formatRepo($, topLevel, name)),
  )

  $.ui.status([...repoSegments, formatLimit(), formatCost()].join(' · '))
}

async function rememberRepo($: EngineInterface, filePath: string): Promise<void> {
  const folder: string = filePath.replace(/[\\/][^\\/]*$/, '')
  const result = await $.process.run(['git', '-C', folder, 'rev-parse', '--show-toplevel'])

  if (result.exitCode !== 0) {
    return
  }

  const topLevel: string = result.stdout.trim()
  touchedRepos.set(topLevel, topLevel.split(/[\\/]/).pop() ?? topLevel)
}

export const register: Register = (on, options) => {
  usdToEur = Number(options.usdToEur) || usdToEur
  monthlyPriceEur = Number(options.monthlyPriceEur) || 0

  on('session.start', async ($, e, next) => {
    const usage = await $.session.usage()
    readFiveHour(usage.rateLimits)
    monthCostUsd = Number((await $.store.get(monthKey())) ?? 0)
    lastSeenCostUsd = usage.cost?.usd
    sessionCostUsd = lastSeenCostUsd
    await refreshStatus($)
    $.clock.every(REFRESH_INTERVAL_MS, () => refreshStatus($))

    return next(e)
  })

  on('session.measure', async ($, e, next) => {
    readFiveHour(e.rateLimits)
    await bookCost($, e.cost?.usd)
    await refreshStatus($)

    return next(e)
  })

  on('turn.complete', async ($, e, next) => {
    if (e.usage !== undefined) {
      addUsage(e.usage)
      await refreshStatus($)
    }

    return next(e)
  })

  for (const tool of TOUCHING_TOOLS) {
    on('tool.call', { tool }, async ($, e, next) => {
      await rememberRepo($, e.file_path)
      await refreshStatus($)

      return next(e)
    })
  }

  // Git state changes through Bash (checkout, commit, scripts).
  on('tool.call', { tool: 'Bash' }, async ($, e, next) => {
    const ran = await next(e)
    await refreshStatus($)

    return ran
  })
}
