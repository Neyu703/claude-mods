import { expect, mock, test } from 'claude-code/testing'
import type { TestBody } from 'claude-code/testing'

type On = Parameters<TestBody>[1]
type Engine = Parameters<TestBody>[0]
type Look = { backdrop?: unknown; style?: unknown; sound?: unknown; colors?: unknown }

const SCENE = { scene: 'synthwave-sun', glass: false }
const TYPED = { origin: { kind: 'composer' }, presentation: { isFullscreen: false, columns: 80 } } as const
const GRADIENT = {
  gradient: {
    stops: [
      { at: 0, color: 'surface-0' },
      { at: 0.3, color: 'bg-accent' },
      { at: 0.52, color: 'surface-1' },
      { at: 1, color: 'surface-1' },
    ],
    angle: 180,
  },
}

// The engine beneath the mod: a store, a roster of surfaces and a record of the looks set.
function stubEngine(on: On, surfaces: string[] = ['desktop'], refuses: (look: Look) => boolean = () => false) {
  const stored = new Map<string, unknown>()
  const session = { stored, surfaces, looks: [] as Look[], tried: 0, cleared: 0 }
  on('env.get', () => ({ value: undefined }))
  on('store.get', (_, e) => ({ value: stored.get(e.key) }))
  on('store.set', (_, e) => {
    stored.set(e.key, e.value)

    return { value: undefined }
  })
  on('command.run', () => ({ text: '' }))
  on('command.register', () => ({ value: { command: 'synthwave' } }))
  on('session.surfaces', () => ({ value: session.surfaces as never }))
  on('session.attach', (_, e) => ({ clientId: e.clientId }))
  on('session.detach', (_, e) => ({ clientId: e.clientId }))
  on('ui.log', () => ({ value: undefined }))
  on('theme.set', (_, e) => {
    session.tried += 1

    if (refuses(e as Look)) {
      throw new Error('refused')
    }

    session.looks.push(e as Look)

    return { value: { isDrawn: true, requestId: 'theme' } }
  })
  on('theme.clear', () => {
    session.cleared += 1

    return { value: { isDrawn: false, reason: 'cleared' } }
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))

  return session
}

const start = ($: Engine) => $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
const setMode = ($: Engine, args: string) => $.command.run({ command: 'synthwave', args, ...TYPED })

async function mount($: Engine, surface: string, component: string, props: object) {
  return $.ui.mount({ plugin: 'synthwave-84', surface, component, props, requestId: 'row' } as never)
}

const OWN = { text: 'hi', origin: { kind: 'composer' }, isExpanded: false }
const TOOL = { tool_use_id: 't', tool: 'Bash', input: { command: 'ls' }, isRunning: false, isErrored: false, isInterrupted: false }
const BAND = { hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 3, bodyColumns: 40, scroll: { offset: 0, rows: 0 }, view: {} }
const HINT = { isDraft: false, isWorking: false, hint: '? for shortcuts' }

const DECORATED: ReadonlyArray<readonly [string, object]> = [
  ['UserMessage', OWN],
  ['AssistantMessage', { text: 'yes', isFirstOfReply: true }],
  ['ToolUse', TOOL],
  ['ToolGroup', { calls: [], isActive: false, isExpanded: false }],
  ['CommandOutput', { command: 'synthwave', args: '', text: 'ok', isErrored: false }],
  ['PromptHint', HINT],
  ['AbovePrompt', BAND],
]

async function isPlain($: Engine, surface: string, component: string, props: object): Promise<boolean> {
  const ui = await mount($, surface, component, props)
  const found = [await ui.find({ type: 'Box' }), await ui.find({ type: 'Text' }), await ui.find({ type: 'Svg' })]
  await ui.unmount()

  return found.every(element => element === undefined)
}

test('desktop alone gets the glow scene, style and sound', async ($, on) => {
  const session = stubEngine(on)
  await start($)

  expect(session.looks.length).toBe(1)
  expect(Object.keys(session.looks[0] ?? {}).sort()).toEqual(['backdrop', 'colors', 'sound', 'style'])
  expect(session.looks[0]?.backdrop).toEqual(SCENE)
})

test('a phone attached at start gets the scene', async ($, on) => {
  const session = stubEngine(on, ['desktop', 'mobile'])
  await start($)

  expect(session.looks[0]?.backdrop).toEqual(SCENE)
  await $.session.attach({ surface: 'mobile', clientId: 'p' })
  expect(session.looks.length).toBe(1)
})

test('attach and detach of a phone switch and restore the backdrop', async ($, on) => {
  const session = stubEngine(on)
  await start($)

  session.surfaces = ['desktop', 'mobile']
  await $.session.attach({ surface: 'mobile', clientId: 'p' })
  await $.session.attach({ surface: 'mobile', clientId: 'q' })
  expect(session.looks.length).toBe(2)
  expect(session.looks[1]?.backdrop).toEqual(SCENE)

  // One of two phones leaves: nothing changes.
  await $.session.detach({ surface: 'mobile', clientId: 'q', reason: 'detach' })
  expect(session.looks.length).toBe(2)

  session.surfaces = ['desktop']
  await $.session.detach({ surface: 'mobile', clientId: 'p', reason: 'detach' })
  expect(session.looks.length).toBe(3)
  expect(session.looks[2]).toEqual(session.looks[0] as Look)
})

test('the end of a session and mode off set no look', async ($, on) => {
  const session = stubEngine(on, ['desktop', 'mobile'])
  await start($)
  session.surfaces = ['desktop']
  await $.session.detach({ surface: 'mobile', clientId: 'p', reason: 'end' })
  expect(session.looks.length).toBe(1)

  await setMode($, 'off')
  expect(session.cleared).toBe(1)
  session.surfaces = ['desktop', 'mobile']
  await $.session.detach({ surface: 'desktop', clientId: 'd', reason: 'detach' })
  session.surfaces = ['desktop']
  await $.session.detach({ surface: 'mobile', clientId: 'p', reason: 'detach' })
  await $.session.attach({ surface: 'mobile', clientId: 'p' })
  expect(session.looks.length).toBe(1)
})

test('a refused sound and style are dropped, the scene kept', async ($, on) => {
  const session = stubEngine(on, ['mobile'], look => look.sound !== undefined || look.style !== undefined)
  await start($)

  expect(session.looks.length).toBe(1)
  expect(session.looks[0]?.backdrop).toEqual(SCENE)
  expect(session.looks[0]?.style).toBeUndefined()
})

test('a refused scene falls back to the desktop look', async ($, on) => {
  const session = stubEngine(on, ['mobile'], look => JSON.stringify(look.backdrop).includes('scene'))
  await start($)

  expect(session.looks[0]?.backdrop).toEqual(GRADIENT)
  expect(session.looks[0]?.sound).toBeDefined()
})

test('a build that refuses every look is survived', async ($, on) => {
  const session = stubEngine(on, ['desktop'], () => true)
  await start($)

  expect(session.tried).toBe(6)
})

test('the backdrop is the scene on mobile and the glow on desktop', async ($, on) => {
  stubEngine(on)
  const props = { scene: 'synthwave-sun', plugin: 'synthwave-84', glass: false }

  const phone = await mount($, 'mobile', 'Backdrop', props)
  expect(String((await phone.find({ type: 'Svg' }))?.props['source'])).toMatch(/class="h"/)
  await phone.unmount()

  const desktop = await mount($, 'desktop', 'Backdrop', props)
  const source = String((await desktop.find({ type: 'Svg' }))?.props['source'])
  await desktop.unmount()
  expect(source).toContain('class="night"')
  expect(source).toContain('feTurbulence')
  expect(source).toContain('.s0{stop-color:#d6d3df}.s1{stop-color:#cee5e8}.s2{stop-color:#dddae5}.s3{stop-color:#dddae5}')
  expect(source).toContain('offset="0.52"')

  expect(await isPlain($, 'mobile', 'Backdrop', { ...props, plugin: 'other' })).toBe(true)
  expect(await isPlain($, 'desktop', 'Backdrop', { ...props, scene: 'other' })).toBe(true)
})

test('nothing is decorated on desktop, vscode or terminal', async ($, on) => {
  stubEngine(on)
  await start($)

  for (const surface of ['desktop', 'vscode', 'terminal']) {
    for (const [component, props] of DECORATED) {
      expect(await isPlain($, surface, component, props)).toBe(true)
    }
  }
})

test('full frames on mobile, subtle and off do not', async ($, on) => {
  stubEngine(on, ['mobile'])
  await start($)

  for (const [component, props] of DECORATED) {
    expect(await isPlain($, 'mobile', component, props)).toBe(false)
  }

  // The neon hint stands in place of the engine's line.
  const hint = await mount($, 'mobile', 'PromptHint', HINT)
  expect(await hint.keepsBeneath()).toBe(false)
  await hint.unmount()

  for (const mode of ['subtle', 'off']) {
    await setMode($, mode)

    for (const [component, props] of DECORATED) {
      expect(await isPlain($, 'mobile', component, props)).toBe(true)
    }
  }
})

test('a tool card names the state of its call and is never red', async ($, on) => {
  stubEngine(on, ['mobile'])
  const states = [
    [{ isRunning: true }, 'running…'],
    [{ isErrored: true }, 'failed'],
    [{ isInterrupted: true, isErrored: true }, 'stopped'],
    [{}, 'done'],
  ] as const

  for (const [flags, word] of states) {
    const ui = await mount($, 'mobile', 'ToolUse', { ...TOOL, ...flags })
    expect((await ui.find({ type: 'Text' }))?.text).toBe(word)
    expect((await ui.find({ type: 'Box' }))?.props['borderColor']).toBe('#2a8c99')
    await ui.unmount()
  }
})

test('only the person’s own prompts are framed', async ($, on) => {
  stubEngine(on, ['mobile'])

  for (const kind of ['bridge', 'sdk']) {
    expect(await isPlain($, 'mobile', 'UserMessage', { ...OWN, origin: { kind } })).toBe(false)
  }

  expect(await isPlain($, 'mobile', 'UserMessage', { ...OWN, origin: { kind: 'task-notification' } })).toBe(true)
  expect(await isPlain($, 'mobile', 'UserMessage', { ...OWN, task: { id: 'a', status: 'completed' } })).toBe(true)
  expect(await isPlain($, 'mobile', 'UserMessage', { ...OWN, from: { name: 'peer' } })).toBe(true)
})

test('the band and an empty hint stay plain', async ($, on) => {
  stubEngine(on, ['mobile'])

  expect(await isPlain($, 'mobile', 'AbovePrompt', { ...BAND, hasSurvey: true })).toBe(true)
  expect(await isPlain($, 'mobile', 'AbovePrompt', { ...BAND, isCollapsed: true })).toBe(true)
  expect(await isPlain($, 'mobile', 'PromptHint', { ...HINT, hint: '' })).toBe(true)
})

const PALETTES = ['synthwave', 'gift', 'ozean', 'amber', 'blutrot', 'violett-eis', 'cyber-gelb', 'plasma']
const AURAS = ['synthwave', 'gift', 'ozean', 'violett-eis']
const BACKDROP = { scene: 'synthwave-sun', plugin: 'synthwave-84', glass: false }

async function svgOf($: Engine, surface: string, component: string, props: object): Promise<string> {
  const ui = await mount($, surface, component, props)
  const source = String((await ui.find({ type: 'Svg' }))?.props['source'])
  await ui.unmount()

  return source
}

async function edgeOf($: Engine, component: string, props: object): Promise<string> {
  const ui = await mount($, 'mobile', component, props)
  const color = String((await ui.find({ type: 'Box' }))?.props['borderColor'])
  await ui.unmount()

  return color
}

test('without a phone only the palettes with a glow use the scene', async ($, on) => {
  const session = stubEngine(on)
  await start($)

  for (const palette of PALETTES) {
    for (const mode of ['full', 'subtle']) {
      await setMode($, mode)
      await setMode($, `palette ${palette}`)
      const look = session.looks.at(-1)
      expect(Object.keys(look ?? {}).sort()).toEqual(['backdrop', 'colors', 'sound', 'style'])
      expect(look?.backdrop).toEqual(AURAS.includes(palette) ? SCENE : GRADIENT)
    }
  }
})

test('every palette has its own scene, gradient and frames', async ($, on) => {
  stubEngine(on, ['mobile'])
  await start($)
  const scenes = new Set<string>()
  const gradients = new Set<string>()
  const frames = new Set<string>()

  for (const palette of PALETTES) {
    await setMode($, `palette ${palette}`)
    scenes.add(await svgOf($, 'mobile', 'Backdrop', BACKDROP))
    gradients.add(await svgOf($, 'desktop', 'Backdrop', BACKDROP))
    frames.add(`${await edgeOf($, 'UserMessage', OWN)} ${await edgeOf($, 'ToolUse', TOOL)}`)
  }

  expect(scenes.size).toBe(PALETTES.length)
  expect(gradients.size).toBe(PALETTES.length)
  expect(frames.size).toBe(PALETTES.length)
})

test('a palette without a glow keeps the plain gradient on desktop', async ($, on) => {
  stubEngine(on)
  await start($)
  await setMode($, 'palette amber')

  const source = await svgOf($, 'desktop', 'Backdrop', BACKDROP)
  expect(source).toContain('preserveAspectRatio="none"')
  expect(source).not.toContain('feTurbulence')
})

test('a palette change with a phone attached keeps the scene and redraws it', async ($, on) => {
  const session = stubEngine(on, ['desktop', 'mobile'])
  await start($)
  const before = await svgOf($, 'mobile', 'Backdrop', BACKDROP)
  expect(before).toContain('stop-color="#ff24ae"')
  expect(await edgeOf($, 'UserMessage', OWN)).toBe('#d4409f')

  await setMode($, 'palette amber')

  expect(session.looks.at(-1)?.backdrop).toEqual(SCENE)
  expect(await svgOf($, 'mobile', 'Backdrop', BACKDROP)).toContain('stop-color="#ffb000"')
  expect(await svgOf($, 'desktop', 'Backdrop', BACKDROP)).toContain('.s0{stop-color:#1a1109}')
  expect(await svgOf($, 'mobile', 'AbovePrompt', BAND)).toContain(await edgeOf($, 'UserMessage', OWN))
})

test('another session’s palette and mode reach a session with a phone', async ($, on) => {
  const session = stubEngine(on, ['mobile'])
  const clock = mock.clock(on)
  await start($)
  await clock.advance(4000)
  expect(session.looks.length).toBe(1)

  session.stored.set('palette:private', 'ozean')
  session.stored.set('mode', 'subtle')
  await clock.advance(2000)
  expect(session.looks.length).toBe(2)
  expect(session.looks[1]?.backdrop).toEqual(SCENE)
  expect(await isPlain($, 'mobile', 'UserMessage', OWN)).toBe(true)
  expect(await svgOf($, 'mobile', 'Backdrop', BACKDROP)).toContain('stop-color="#00e5ff"')

  session.stored.set('mode', 'full')
  await clock.advance(2000)
  expect(await isPlain($, 'mobile', 'UserMessage', OWN)).toBe(false)
})
