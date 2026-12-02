import { expect, test } from 'claude-code/testing'

function stubEngine(on: Parameters<Parameters<typeof test>[1]>[1]): void {
  const stored = new Map<string, unknown>()
  on('store.get', (_, e) => ({ value: stored.get(e.key) }))
  on('store.set', (_, e) => {
    stored.set(e.key, e.value)

    return { value: undefined }
  })
  on('clock.now', () => ({ value: 0 }))
  on('command.run', () => ({ text: '' }))
  on('command.register', () => ({ value: { command: 'synthwave' } }))
  on('theme.set', () => ({ value: { isDrawn: true, requestId: 'theme' } }))
  on('theme.clear', () => ({ value: { isDrawn: false, reason: 'cleared' } }))
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
}

test('the band counts calls and failures', async ($, on) => {
  stubEngine(on)
  on('tool.call', (_, e) => (e.tool === 'Bash' ? { result: {}, isError: true } : { result: {} }))

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await $.tool.call({ tool: 'Bash', command: 'exit 1' })
  await $.tool.call({ tool: 'Read', file_path: '/a.txt' })

  const ui = await $.ui.mount({ plugin: 'synthwave-84', component: 'AbovePrompt', requestId: 'above', surface: 'desktop', props: { hasSurvey: false } })

  expect((await ui.find({ type: 'Text', text: /2 commands/ }))?.text).toBe('2 commands')
  expect((await ui.find({ type: 'Text', text: /failed/ }))?.text).toBe('· 1 failed')
  await ui.unmount()
})

test('the band stays away before any call', async ($, on) => {
  stubEngine(on)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  const ui = await $.ui.mount({ plugin: 'synthwave-84', component: 'AbovePrompt', requestId: 'above', surface: 'desktop', props: { hasSurvey: false } })

  expect(await ui.find({ type: 'Text', text: /command/ })).toBe(undefined)
  await ui.unmount()
})

test('/synthwave rejects an unknown mode and accepts a known one', async ($, on) => {
  stubEngine(on)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  expect((await $.command.run({ command: 'synthwave', args: 'disco' })).text).toMatch(/Unknown/)
  expect((await $.command.run({ command: 'synthwave', args: 'subtle' })).text).toBe('Synthwave: subtle')
  expect((await $.command.run({ command: 'synthwave', args: 'off' })).text).toBe('Synthwave: off')
})
