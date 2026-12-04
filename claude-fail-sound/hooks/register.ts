import type { Register } from 'claude-code'

const SOUNDS = ['boom', 'clang1', 'clang2', 'clang3', 'thud'] as const
const COMMAND_TOOLS = new Set(['Bash', 'PowerShell'])
const COOLDOWN_MS = 1500

const TOASTS = ['💥 BOOM', '🔩 Clang!', '☠️ Command failed', '🧨 Nope.']

const pickRandom = <T,>(items: readonly T[]): T => items[Math.floor(Math.random() * items.length)]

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
    const asset = `sounds/${pickRandom(SOUNDS)}.wav`
    // $.audio.play has no player on Windows terminals and resolves silently,
    // so play the file through the OS instead (not awaited: don't delay the result).
    const file = `${$.plugin.root}/${asset}`.replace(/\//g, '\\')
    $.process
      .run(
        ['powershell.exe', '-NoProfile', '-NonInteractive', '-Command', `(New-Object Media.SoundPlayer '${file}').PlaySync()`],
        { timeoutMs: 10000 },
      )
      .catch(() => $.audio.play({ asset }))
      .catch(() => {
        // No player at all: the toast alone is the signal.
      })
    return ran
  })
}
