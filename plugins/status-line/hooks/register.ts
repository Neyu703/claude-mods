import type { EngineInterface, Register, SessionRateLimit } from 'claude-code'

type LimitReading = { percent: number; resetsAt?: string; readAt: number }

const REFRESH_INTERVAL_MS = 60_000
const TOUCHING_TOOLS = ['Read', 'Edit', 'Write'] as const

// Git top-level path -> repo folder name, in the order the repos were first touched.
const touchedRepos = new Map<string, string>()
let fiveHourReading: LimitReading | undefined

function readFiveHour(rateLimits: readonly SessionRateLimit[]): void {
  const window = rateLimits.find(limit => limit.kind === 'five_hour')

  if (window !== undefined) {
    fiveHourReading = { percent: window.percentUsed, resetsAt: window.resetsAt, readAt: Date.now() }
  }
}

// The limit only moves with this session's own responses; other chats' usage shows up with the next one.
function formatLimit(): string {
  if (fiveHourReading === undefined) {
    return '5h: –'
  }

  if (fiveHourReading.resetsAt !== undefined && Date.parse(fiveHourReading.resetsAt) < Date.now()) {
    return '5h: zurückgesetzt'
  }

  const ageMinutes: number = Math.floor((Date.now() - fiveHourReading.readAt) / 60_000)

  return `5h: ${fiveHourReading.percent}% (Stand ${ageMinutes < 1 ? 'jetzt' : `vor ${ageMinutes} Min`})`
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

  $.ui.status([...repoSegments, formatLimit()].join(' · '))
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

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    readFiveHour((await $.session.usage()).rateLimits)
    await refreshStatus($)
    $.clock.every(REFRESH_INTERVAL_MS, () => refreshStatus($))

    return next(e)
  })

  on('session.measure', async ($, e, next) => {
    readFiveHour(e.rateLimits)
    await refreshStatus($)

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
