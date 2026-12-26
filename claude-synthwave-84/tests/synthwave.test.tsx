import type { ThemeSetArgs } from 'claude-code'
import { expect, mock, test } from 'claude-code/testing'
import type { TestBody } from 'claude-code/testing'

const TYPED = { origin: { kind: 'composer' }, presentation: { isFullscreen: false, columns: 80 } } as const

const WORK_DIR = 'C:\\Users\\h.nguyen\\.claude-work'

function stubEngine(on: Parameters<TestBody>[1], env: { dir?: string } = {}, stored = new Map<string, unknown>()): ThemeSetArgs[] {
  const themes: ThemeSetArgs[] = []
  on('store.get', (_, e) => ({ value: stored.get(e.key) }))
  on('store.set', (_, e) => {
    stored.set(e.key, e.value)

    return { value: undefined }
  })
  on('env.get', () => ({ value: env.dir }))
  on('command.run', () => ({ text: '' }))
  on('session.surfaces', () => ({ value: ['desktop'] }))
  on('command.register', () => ({ value: { command: 'synthwave' } }))
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('theme.set', (_, e) => {
    themes.push(e)

    return { value: { isDrawn: true, requestId: 'theme' } }
  })
  on('theme.clear', () => ({ value: { isDrawn: false, reason: 'cleared' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))

  return themes
}

const START = { cwd: '/', surface: 'desktop', isInteractive: true } as const

test('/synthwave rejects an unknown mode and accepts a known one', async ($, on) => {
  stubEngine(on)
  await $.session.start(START)

  expect((await $.command.run({ command: 'synthwave', args: 'disco', ...TYPED })).text).toMatch(/Unknown/)
  expect((await $.command.run({ command: 'synthwave', args: 'subtle', ...TYPED })).text).toBe('Synthwave: subtle')
  expect((await $.command.run({ command: 'synthwave', args: 'off', ...TYPED })).text).toBe('Synthwave: off')
})

test('private instance defaults to the pink palette', async ($, on) => {
  const themes = stubEngine(on)
  await $.session.start(START)

  expect(themes[0]?.colors?.label).toBe("Synthwave '84")
  expect(themes[0]?.colors?.inputs?.dark?.['gray-0']).toBe('#ff8fe0')
})

test('work instance defaults to the green palette', async ($, on) => {
  const themes = stubEngine(on, { dir: WORK_DIR })
  await $.session.start(START)

  expect(themes[0]?.colors?.label).toBe("Synthwave '84 · Giftgrün")
  expect(themes[0]?.colors?.inputs?.dark?.['gray-0']).toBe('#7dff5c')
  expect(themes[0]?.colors?.inputs?.dark?.['gray-850']).toBe('#111d14')
})

test('a palette pick is stored per instance and leaves the other alone', async ($, on) => {
  const stored = new Map<string, unknown>()
  const env: { dir?: string } = { dir: WORK_DIR }
  const themes = stubEngine(on, env, stored)
  await $.session.start(START)

  expect((await $.command.run({ command: 'synthwave', args: 'palette ozean', ...TYPED })).text).toBe('Palette: Ozean')
  expect(stored.get('palette:work')).toBe('ozean')
  expect(stored.has('palette:private')).toBe(false)
  expect(themes.at(-1)?.colors?.label).toBe("Synthwave '84 · Ozean")

  env.dir = undefined
  await $.session.start(START)

  expect(themes.at(-1)?.colors?.label).toBe("Synthwave '84")
})

test('an unknown stored palette falls back to the instance default', async ($, on) => {
  const themes = stubEngine(on, { dir: WORK_DIR }, new Map([['palette:work', 'gone']]))
  await $.session.start(START)

  expect(themes[0]?.colors?.label).toBe("Synthwave '84 · Giftgrün")
})

test('/synthwave palette rejects an unknown id', async ($, on) => {
  const stored = new Map<string, unknown>()
  stubEngine(on, {}, stored)
  await $.session.start(START)

  expect((await $.command.run({ command: 'synthwave', args: 'palette neon', ...TYPED })).text).toMatch(/Unknown palette/)
  expect((await $.command.run({ command: 'synthwave', args: 'palette', ...TYPED })).text).toMatch(/Unknown palette/)
  expect(stored.has('palette:private')).toBe(false)
})

const PALETTE = {
  plugin: 'synthwave-84',
  component: 'Pane',
  requestId: 'palette',
  props: { title: 'Palette', isFocused: false, bodyColumns: 60, placement: 'dock', scroll: { offset: 0, bodyRows: 20 }, view: {} },
} as const

test('/palette opens the pane, whose row click saves the pick', async ($, on) => {
  const stored = new Map<string, unknown>()
  const themes = stubEngine(on, {}, stored)
  await $.session.start(START)

  expect((await $.command.run({ command: 'palette', args: '', ...TYPED })).text).toBe('Palette')

  const ui = await $.ui.mount({ ...PALETTE, surface: 'desktop' })
  expect(await ui.find({ type: 'Button', key: 'amber' })).toBeDefined()
  await ui.press({ key: 'amber' })
  expect(stored.get('palette:private')).toBe('amber')
  // The window backdrop reads surface-0 and surface-1 of the theme that was just set.
  expect(themes.at(-1)?.colors?.label).toBe("Synthwave '84 · Amber")
  expect(themes.at(-1)?.colors?.inputs?.dark?.['gray-850']).toBe('#241810')
  expect(themes.at(-1)?.colors?.inputs?.dark?.['gray-900']).toBe('#1a1109')
  expect(themes.at(-1)?.colors?.inputs?.light?.['bg-user-message']).toBe('#e8d8bc')
  await ui.unmount()
})

test('the terminal pane lists the palettes and names the command', async ($, on) => {
  stubEngine(on)
  await $.session.start(START)

  const ui = await $.ui.mount({ ...PALETTE, surface: 'terminal' })
  expect(await ui.find({ type: 'Text', text: /\/synthwave palette/ })).toBeDefined()
  await ui.unmount()
})

test('a session follows a palette another session stored', async ($, on) => {
  const stored = new Map<string, unknown>()
  const themes = stubEngine(on, {}, stored)
  const clock = mock.clock(on)
  await $.session.start(START)
  const applied = themes.length

  await clock.advance(4000)
  expect(themes.length).toBe(applied)

  stored.set('palette:private', 'amber')
  await clock.advance(2000)
  expect(themes.length).toBe(applied + 1)
  expect(themes.at(-1)?.colors?.label).toBe("Synthwave '84 · Amber")

  await clock.advance(4000)
  expect(themes.length).toBe(applied + 1)
})
