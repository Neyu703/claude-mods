import { expect, test } from 'claude-code/testing'

function stubEngine(on: Parameters<Parameters<typeof test>[1]>[1]): void {
  const stored = new Map<string, unknown>()
  on('store.get', (_, e) => ({ value: stored.get(e.key) }))
  on('store.set', (_, e) => {
    stored.set(e.key, e.value)

    return { value: undefined }
  })
  on('command.run', () => ({ text: '' }))
  on('command.register', () => ({ value: { command: 'synthwave' } }))
  on('theme.set', () => ({ value: { isDrawn: true, requestId: 'theme' } }))
  on('theme.clear', () => ({ value: { isDrawn: false, reason: 'cleared' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
}

test('/synthwave rejects an unknown mode and accepts a known one', async ($, on) => {
  stubEngine(on)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  expect((await $.command.run({ command: 'synthwave', args: 'disco' })).text).toMatch(/Unknown/)
  expect((await $.command.run({ command: 'synthwave', args: 'subtle' })).text).toBe('Synthwave: subtle')
  expect((await $.command.run({ command: 'synthwave', args: 'off' })).text).toBe('Synthwave: off')
})
