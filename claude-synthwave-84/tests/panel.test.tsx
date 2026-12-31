import type { ThemeSetArgs } from 'claude-code'
import { expect, test } from 'claude-code/testing'
import type { TestBody } from 'claude-code/testing'

import { BACKDROPS, STILLS } from '../hooks/backdrops'

type On = Parameters<TestBody>[1]
type Engine = Parameters<TestBody>[0]

const TYPED = { origin: { kind: 'composer' }, presentation: { isFullscreen: false, columns: 80 } } as const
const NOON = new Date(2026, 0, 1, 12).getTime()

function stubEngine(on: On, stored = new Map<string, unknown>()) {
  const looks: ThemeSetArgs[] = []
  on('env.get', () => ({ value: undefined }))
  on('store.get', (_, e) => ({ value: stored.get(e.key) }))
  on('store.set', (_, e) => {
    stored.set(e.key, e.value)

    return { value: undefined }
  })
  on('clock.now', () => ({ value: NOON }))
  on('command.run', () => ({ text: '' }))
  on('command.register', () => ({ value: { command: 'synthwave' } }))
  on('session.surfaces', () => ({ value: ['desktop'] }))
  on('ui.log', () => ({ value: undefined }))
  on('theme.set', (_, e) => {
    looks.push(e)

    return { value: { isDrawn: true, requestId: 'theme' } }
  })
  on('theme.clear', () => ({ value: { isDrawn: false, reason: 'cleared' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))

  return { looks, stored }
}

const bg = ($: Engine, id: string) => $.command.run({ command: 'synthwave', args: `bg ${id}`, ...TYPED })

const pane = ($: Engine) =>
  $.ui.mount({
    plugin: 'synthwave-84',
    surface: 'desktop',
    component: 'Pane',
    requestId: 'palette',
    props: { bodyColumns: 40, scroll: { offset: 0, bodyRows: 40 }, placement: 'dock' },
  } as never)

test('the pane offers every backdrop and applies a click', async ($, on) => {
  const { looks, stored } = stubEngine(on)
  const ui = await pane($)

  for (const { id } of [...BACKDROPS, ...STILLS]) {
    expect(await ui.find({ key: `bg-${id}` })).toBeDefined()
  }
  await ui.press({ key: 'bg-aurora' })
  expect(stored.get('backdrop:private')).toBe('aurora')
  expect(looks.at(-1)?.backdrop).toEqual({ scene: 'synthwave-bg-aurora', glass: false })
  await ui.press({ key: 'bg-glow-ozean' })
  expect(looks.at(-1)?.backdrop).toEqual({ scene: 'synthwave-still-glow-ozean', glass: false })
  await ui.press({ key: 'bg-none' })
  expect(looks.at(-1)?.backdrop).toBe(undefined)
  await ui.unmount()
})

test('daily switches on and back to the one of today, random picks another', async ($, on) => {
  const { stored } = stubEngine(on, new Map<string, unknown>([['mode', 'off']]))
  const ui = await pane($)

  await ui.press({ key: 'daily' })
  expect(stored.get('backdrop:private')).toBe('daily')
  await ui.press({ key: 'daily' })
  const today = stored.get('backdrop:private')
  expect(BACKDROPS.some(backdrop => backdrop.id === today)).toBe(true)
  await ui.press({ key: 'random' })
  expect(stored.get('backdrop:private')).not.toBe(today)
  await ui.unmount()
})

test('/synthwave bg shares the choice and rejects nonsense', async ($, on) => {
  const { looks, stored } = stubEngine(on)

  expect((await bg($, 'sunset')).text).toBe('Backdrop: sunset')
  expect((await bg($, 'gradient')).text).toBe('Backdrop: gradient')
  expect(looks.at(-1)?.backdrop).toHaveProperty('gradient')
  expect((await bg($, 'random')).text).toMatch(/^Backdrop: /)
  expect((await bg($, 'neon')).text).toMatch(/Unknown backdrop/)
  expect(stored.get('backdrop:private')).not.toBe('neon')
})

test('by time of day a click fills the chosen slot and shows the one of now', async ($, on) => {
  const { looks, stored } = stubEngine(on)
  const ui = await pane($)

  await ui.press({ key: 'daytime' })
  expect(stored.get('backdrop:private')).toBe('daytime')
  await ui.press({ key: 'bg-silk' })
  expect(looks.at(-1)?.backdrop).toEqual({ scene: 'synthwave-bg-silk', glass: false })
  await ui.press({ key: 'slot-evening' })
  await ui.press({ key: 'bg-sunset' })
  expect(stored.get('daytime:private')).toEqual({ morning: 'aurora', day: 'silk', evening: 'sunset' })
  await ui.press({ key: 'fixed' })
  expect(stored.get('backdrop:private')).toBe('silk')
  await ui.unmount()
})

test('favourites, tempo and intensity are saved without a new look', async ($, on) => {
  const { looks, stored } = stubEngine(on, new Map<string, unknown>([['backdrop:private', 'aurora']]))
  await bg($, 'aurora')
  const ui = await pane($)
  const before = looks.length

  await ui.press({ key: 'fav-silk' })
  await ui.press({ key: 'tempo-2' })
  await ui.press({ key: 'strength-0' })
  expect(stored.get('favourites:private')).toEqual(['silk'])
  expect(stored.get('tempo:private')).toBe(2)
  expect(stored.get('strength:private')).toBe(0)
  expect(looks.length).toBe(before)
  await ui.unmount()
})
