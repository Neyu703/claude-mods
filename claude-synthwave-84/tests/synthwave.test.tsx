import type { ThemeSetArgs } from 'claude-code'
import { expect, test } from 'claude-code/testing'

function stubEngine(on: Parameters<Parameters<typeof test>[1]>[1], configDir?: string): ThemeSetArgs[] {
  const themes: ThemeSetArgs[] = []
  const stored = new Map<string, unknown>()
  on('store.get', (_, e) => ({ value: stored.get(e.key) }))
  on('store.set', (_, e) => {
    stored.set(e.key, e.value)

    return { value: undefined }
  })
  on('command.run', () => ({ text: '' }))
  on('command.register', () => ({ value: { command: 'synthwave' } }))
  on('env.get', () => ({ value: configDir }))
  on('theme.set', (_, e) => {
    themes.push(e)

    return { value: { isDrawn: true, requestId: 'theme' } }
  })
  on('theme.clear', () => ({ value: { isDrawn: false, reason: 'cleared' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))

  return themes
}

test('/synthwave rejects an unknown mode and accepts a known one', async ($, on) => {
  stubEngine(on)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  expect((await $.command.run({ command: 'synthwave', args: 'disco' })).text).toMatch(/Unknown/)
  expect((await $.command.run({ command: 'synthwave', args: 'subtle' })).text).toBe('Synthwave: subtle')
  expect((await $.command.run({ command: 'synthwave', args: 'off' })).text).toBe('Synthwave: off')
})

test('private instance gets the pink theme', async ($, on) => {
  const themes = stubEngine(on)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  expect(themes[0]?.colors?.label).toBe("Synthwave '84")
  expect(themes[0]?.colors?.inputs?.dark?.['gray-0']).toBe('#ff8fe0')
})

test('work instance gets the green theme', async ($, on) => {
  const themes = stubEngine(on, 'C:\\Users\\h.nguyen\\.claude-work')
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  expect(themes[0]?.colors?.label).toBe("Synthwave '84 · Arbeit")
  expect(themes[0]?.colors?.inputs?.dark?.['gray-0']).toBe('#7dff5c')
  expect(themes[0]?.colors?.inputs?.dark?.['gray-850']).toBe('#111d14')
  expect(themes[0]?.colors?.inputs?.dark?.['role-accent-fill']).not.toBe(themes[0]?.colors?.inputs?.dark?.['role-success-fill'])
})
