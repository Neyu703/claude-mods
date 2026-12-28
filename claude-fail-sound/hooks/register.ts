import type { EngineInterface, Register } from 'claude-code'
import { isLoud, readSchedule } from './schedule'

const SOUNDS = ['fahhh', 'vine-boom', 'bruh', 'windows-error', 'sad-trombone', 'metal-pipe', 'oof'] as const
const COMMAND_TOOLS = new Set(['Bash', 'PowerShell'])
const COOLDOWN_MS = 1500

const TOASTS = ['💥 BOOM', '🔩 Clang!', '☠️ Command failed', '🧨 Nope.']

const pickRandom = <T,>(items: readonly T[]): T => items[Math.floor(Math.random() * items.length)] as T

/** Kept in the store, so the choice holds for all sessions and after a restart. */
const isMuted = async ($: EngineInterface): Promise<boolean> => (await $.store.get('isMuted')) === true

export const register: Register = (on, options) => {
  const schedule = readSchedule(options)
  let lastPlayedAt = 0

  on('session.start', async ($, e, next) => {
    await $.command.register({ name: 'fail-sound', description: 'Turn the fail sounds on or off' })
    return next(e)
  })

  on('command.run', { command: 'fail-sound' }, async ($, e) => {
    const wanted = e.args.trim().toLowerCase()
    const muted = wanted === 'on' ? false : wanted === 'off' ? true : !(await isMuted($))
    await $.store.set('isMuted', muted)
    return { text: muted ? '🔇 Fail sounds off' : '🔊 Fail sounds on' }
  })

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
    // Muted or outside the chosen hours, the toast alone is the signal.
    if ((await isMuted($)) || !isLoud(schedule, now)) {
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
