import type { Register } from 'claude-code'

const SOUNDS = ['fahhh', 'vine-boom', 'bruh', 'windows-error', 'sad-trombone', 'metal-pipe', 'oof'] as const
const COMMAND_TOOLS = new Set(['Bash', 'PowerShell'])
const COOLDOWN_MS = 1500
const FIRST_LOUD_HOUR = 6
const FIRST_QUIET_HOUR = 22

const TOASTS = ['💥 BOOM', '🔩 Clang!', '☠️ Command failed', '🧨 Nope.']

const pickRandom = <T,>(items: readonly T[]): T => items[Math.floor(Math.random() * items.length)]

/** Sounds play from 6:00 to 21:59 local time; at night the toast alone is the signal. */
const isLoudHour = (timestamp: number): boolean => {
  const hour = new Date(timestamp).getHours()
  return hour >= FIRST_LOUD_HOUR && hour < FIRST_QUIET_HOUR
}

export const register: Register = on => {
  let lastPlayedAt = 0

  on('tool.call', async ($, e, next) => {
    const ran = await next(e)
    if (!COMMAND_TOOLS.has(e.tool) || ran.isError !== true) {
      return ran
    }

    const now = await $.clock.now()
    if (now - lastPlayedAt < COOLDOWN_MS) {
      return ran
    }
    lastPlayedAt = now

    $.ui.toast(pickRandom(TOASTS))
    if (!isLoudHour(now)) {
      return ran
    }
    const asset = `sounds/${pickRandom(SOUNDS)}.mp3`
    // $.audio.play has no player on Windows terminals and resolves silently,
    // so play the file through the OS instead (not awaited: don't delay the result).
    const file = `${$.plugin.root}/${asset}`.replace(/\//g, '\\')
    const script = [
      'Add-Type -AssemblyName presentationCore',
      '$player = New-Object System.Windows.Media.MediaPlayer',
      `$player.Open([uri]'${file}')`,
      'while (-not $player.NaturalDuration.HasTimeSpan) { Start-Sleep -Milliseconds 50 }',
      '$player.Play()',
      'Start-Sleep -Milliseconds ($player.NaturalDuration.TimeSpan.TotalMilliseconds + 200)',
    ].join('; ')
    $.process
      .run(['powershell.exe', '-NoProfile', '-NonInteractive', '-Command', script], { timeoutMs: 15000 })
      .catch(() => $.audio.play({ asset }))
      .catch(() => {
        // No player at all: the toast alone is the signal.
      })
    return ran
  })
}
