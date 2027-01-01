import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, ThemeMessageRule, ThemeSetArgs, ThemeSound, ThemeStyle, Timer } from 'claude-code'

import type { CallLabel, Mode } from '../types'
import { drawAura, hasAura } from './aura'
import {
  BACKDROPS,
  GROUPS,
  LEVELS,
  SLOTS,
  STILLS,
  animatedId,
  backdropOfDay,
  labelOf,
  parseBackdrop,
  parseDaytime,
  parseFavourites,
  parseLevel,
  randomBackdrop,
  slotOf,
  toggleFavourite,
} from './backdrops'
import type { BackdropChoice, BackdropId, Level, Slot, StillId } from './backdrops'
import { drawStill } from './stills'
import { makeColors } from './make-colors.js'
import { drawHorizon, drawScene, frameColorsOf, sceneColorsOf } from './scene'

// Synthwave '84 palette.
const PINK = '#ff7edb'
const CYAN = '#36f9f6'
const YELLOW = '#fede5d'
const GREEN = '#72f1b8'
const RED = '#fe4450'

// A still gradient in palette names, so it follows light and dark. The accent glow sits
// in the upper third; from the middle down it is surface-1, the color of the message
// bar and of question and permission panels, so those meet it seamlessly.
const BACKDROP = {
  backdrop: {
    gradient: {
      stops: [
        { at: 0, color: 'surface-0' },
        { at: 0.3, color: 'bg-accent' },
        { at: 0.52, color: 'surface-1' },
        { at: 1, color: 'surface-1' },
      ],
      angle: 180,
    },
  },
} as const

// With a phone attached, or a palette with a glow of its own, the backdrop becomes a scene a
// hook draws; no veil over it.
const SCENE_NAME = 'synthwave-sun'
const SCENE_BACKDROP = { backdrop: { scene: SCENE_NAME, glass: false } } as const

// An animated backdrop is its own scene, so picking another one redraws. Its colors are
// made for the dark side, which it therefore asks for.
const ANIMATED = 'synthwave-bg-'
const STILL = 'synthwave-still-'
const stillBackdrop = (id: StillId) => ({ backdrop: { scene: `${STILL}${id}`, glass: false } }) as const
const animatedBackdrop = (id: BackdropId) => ({ backdrop: { scene: `${ANIMATED}${id}`, glass: false }, overrideColorScheme: 'dark' }) as const

const bubble: ThemeMessageRule = { radius: 10, padding: 14, borderWidth: 1 }
const text = { Text: { fontSize: 15, lineHeight: 24 }, Heading: { color: 'text-accent' } } as const

type Instance = 'private' | 'work'

type Hex = `#${string}`

type Palette = {
  id: string
  label: string
  accent: Hex
  success: Hex
  // gray-0 in dark mode: tints the app's own frames.
  neonBorder: Hex
  // Glow of the user bubble in the full style, and its quiet border in the subtle one.
  userGlow: Hex
  subtleBorder: Hex
  // Dark surfaces 0 to 3, rising.
  surfaces: readonly [Hex, Hex, Hex, Hex]
  textSecondary: Hex
  textMuted: Hex
  userBg: Hex
  assistantBg: Hex
  // Second neon: assistant bubbles, tool cards and the pro role.
  secondary: Hex
  // Light mode: a darker accent for light ground and tinted surfaces 0 to 3.
  light: { accent: Hex; success?: Hex; surfaces: readonly [Hex, Hex, Hex, Hex]; userBg: Hex; assistantBg: Hex }
}

// Only the dark side differs per palette; light mode is shared.
const PALETTES: readonly Palette[] = [
  {
    id: 'synthwave',
    label: 'Synthwave Pink',
    accent: PINK,
    success: GREEN,
    neonBorder: '#ff8fe0',
    userGlow: '#ff7edb66',
    subtleBorder: '#ff7edb55',
    surfaces: ['#1d1a2b', '#241b2f', '#262335', '#2a2640'],
    textSecondary: '#d6d2ee',
    textMuted: '#9ea3cf',
    userBg: '#2e1f3e',
    assistantBg: '#241b2f',
    secondary: CYAN,
    light: { accent: '#0e7c8c', surfaces: ['#d6d3df', '#dddae5', '#e3e1ea', '#e3e1ea'], userBg: '#cfcbe0', assistantBg: '#e8e6ee' },
  },
  // Success moves to cyan, since mint sits too close to toxic green.
  {
    id: 'gift',
    label: 'Giftgrün',
    accent: '#39ff14',
    success: CYAN,
    neonBorder: '#7dff5c',
    userGlow: '#39ff1466',
    subtleBorder: '#39ff1455',
    surfaces: ['#0d1610', '#111d14', '#142318', '#18291c'],
    textSecondary: '#d3f0d8',
    textMuted: '#9fcfa8',
    userBg: '#17301d',
    assistantBg: '#111d14',
    secondary: CYAN,
    light: { accent: '#1f7a00', success: '#0e7c8c', surfaces: ['#d3dfd4', '#dbe6dc', '#e2ece3', '#e2ece3'], userBg: '#c9ddcb', assistantBg: '#e4eee5' },
  },
  {
    id: 'ozean',
    label: 'Ozean',
    accent: '#00e5ff',
    success: '#a6ff9e',
    neonBorder: '#7df0ff',
    userGlow: '#00e5ff66',
    subtleBorder: '#00e5ff55',
    surfaces: ['#08171c', '#0b2026', '#0e262e', '#112f38'],
    textSecondary: '#cfeaf0',
    textMuted: '#93bcc6',
    userBg: '#10303a',
    assistantBg: '#0b2026',
    secondary: '#6bb4ff',
    light: { accent: '#006d99', surfaces: ['#d1dfe3', '#d9e6ea', '#e0ecef', '#e0ecef'], userBg: '#c5dde3', assistantBg: '#e3eef1' },
  },
  {
    id: 'amber',
    label: 'Amber',
    accent: '#ffb000',
    success: '#9be564',
    neonBorder: '#ffcc4d',
    userGlow: '#ffb00066',
    subtleBorder: '#ffb00055',
    surfaces: ['#1a1109', '#241810', '#2b1d12', '#352417'],
    textSecondary: '#f3e2c8',
    textMuted: '#c9ab86',
    userBg: '#3a2814',
    assistantBg: '#241810',
    secondary: '#ff7a45',
    light: { accent: '#8f5400', surfaces: ['#e6dccb', '#ece3d4', '#f1e9dc', '#f1e9dc'], userBg: '#e8d8bc', assistantBg: '#f2eadf' },
  },
  {
    id: 'blutrot',
    label: 'Blutrot',
    accent: '#ff1f3d',
    success: CYAN,
    neonBorder: '#ff8080',
    userGlow: '#ff1f3d66',
    subtleBorder: '#ff1f3d55',
    surfaces: ['#1a0a0e', '#241015', '#2c141a', '#371a22'],
    textSecondary: '#f3d3d9',
    textMuted: '#c99aa5',
    userBg: '#3d1520',
    assistantBg: '#241015',
    secondary: '#ff4d6d',
    light: { accent: '#b8153b', surfaces: ['#e5d5d9', '#ebdde0', '#f0e4e7', '#f0e4e7'], userBg: '#ebcdd4', assistantBg: '#f2e6e9' },
  },
  {
    id: 'violett-eis',
    label: 'Violett-Eis',
    accent: '#b69cff',
    success: '#7cf7e0',
    neonBorder: '#cdb9ff',
    userGlow: '#b69cff66',
    subtleBorder: '#b69cff55',
    surfaces: ['#0c1020', '#121830', '#171f3a', '#1d2746'],
    textSecondary: '#d6dcf5',
    textMuted: '#9aa6d6',
    userBg: '#1e2a52',
    assistantBg: '#121830',
    secondary: '#7cf7e0',
    light: { accent: '#5b3fc4', surfaces: ['#d6d9ea', '#dde0ef', '#e4e6f3', '#e4e6f3'], userBg: '#ccd0ea', assistantBg: '#e6e8f4' },
  },
  {
    id: 'cyber-gelb',
    label: 'Cyber-Gelb',
    accent: '#f5ff3a',
    success: CYAN,
    neonBorder: '#f9ff80',
    userGlow: '#f5ff3a66',
    subtleBorder: '#f5ff3a55',
    surfaces: ['#0e0f08', '#15160c', '#1b1d10', '#232614'],
    textSecondary: '#e6e8c4',
    textMuted: '#b0b38a',
    userBg: '#26280f',
    assistantBg: '#15160c',
    secondary: CYAN,
    light: { accent: '#666b00', surfaces: ['#dfe0c9', '#e5e6d1', '#eaebd9', '#eaebd9'], userBg: '#d9dbb4', assistantBg: '#ecedde' },
  },
  {
    id: 'plasma',
    label: 'Plasma-Magenta',
    accent: '#ff00e6',
    success: CYAN,
    neonBorder: '#ff66f0',
    userGlow: '#ff00e666',
    subtleBorder: '#ff00e655',
    surfaces: ['#1a0a1e', '#240f2a', '#2c1334', '#38193f'],
    textSecondary: '#f3d3f0',
    textMuted: '#c99ac5',
    userBg: '#3d1546',
    assistantBg: '#240f2a',
    secondary: CYAN,
    light: { accent: '#a8009a', surfaces: ['#e3d3e3', '#e9dbe9', '#eee2ee', '#eee2ee'], userBg: '#e6cbe6', assistantBg: '#f0e5f0' },
  },
]

const DEFAULT_PALETTE: Readonly<Record<Instance, string>> = { private: 'synthwave', work: 'gift' }

function findPalette(id: unknown): Palette | undefined {
  return PALETTES.find(palette => palette.id === id)
}

function defaultPalette(instance: Instance): Palette {
  return findPalette(DEFAULT_PALETTE[instance]) ?? PALETTES[0]
}

function makeLook(palette: Palette) {
  const { accent, success, neonBorder, userGlow, subtleBorder, surfaces, textSecondary, textMuted, userBg, assistantBg, secondary } = palette
  const label = palette.id === 'synthwave' ? "Synthwave '84" : `Synthwave '84 · ${palette.label}`

  // Dark is the neon night; light is a muted slate dusk with teal accents, easy on the eyes.
  const { theme: baseTheme, problems } = makeColors({
    label,
    contrast: 'more',
    codeTheme: { dark: 'synthwave-84', light: 'github-light' },
    roles: { accent, danger: RED, success, warning: YELLOW, pro: secondary },
    light: {
      roles: { accent: palette.light.accent, pro: '#6a3fb0', success: palette.light.success ?? '#1a8a4a', warning: '#a87400', danger: '#c0283f' },
      gray: {
        anchors: {
          'surface-0': palette.light.surfaces[0],
          'surface-1': palette.light.surfaces[1],
          'surface-2': palette.light.surfaces[2],
          'surface-3': palette.light.surfaces[3],
          'text-primary': '#15121d',
          'text-secondary': '#2f2a3c',
          'text-muted': '#46405a',
        },
      },
      git: { added: '#14683a', removed: '#9e1c35', modified: '#6e4a00', merged: '#7d2a8f', closed: '#963d18', conflicting: '#8a3700', draft: '#434870' },
    },
    dark: {
      gray: {
        anchors: {
          'surface-0': surfaces[0],
          'surface-1': surfaces[1],
          'surface-2': surfaces[2],
          'surface-3': surfaces[3],
          'text-primary': '#fdfdfd',
          'text-secondary': textSecondary,
          'text-muted': textMuted,
        },
      },
      // Tuned brighter than the code palette so diff lines read clearly on the purple surfaces.
      git: { added: '#4ef0a0', removed: '#ff6b78', modified: YELLOW, merged: '#ff8fe0', closed: '#ff8a7e', conflicting: '#ff9a5c', draft: '#b4b9e3' },
    },
  })

  // In dark mode every app border is a faint wash of gray-0, near white by default.
  // Tinting it with the neon accent turns the app's own frames (code blocks, tool groups) that color.
  // The four message colors follow the mode, so the bubbles work in light and dark.
  const theme: typeof baseTheme = {
    ...baseTheme,
    inputs: {
      ...baseTheme.inputs,
      dark: {
        ...baseTheme.inputs.dark,
        'gray-0': neonBorder,
        'bg-user-message': userBg,
        'text-user-message': '#fdfdfd',
        'bg-assistant-message': assistantBg,
        'text-assistant-message': '#fdfdfd',
      },
      light: {
        ...baseTheme.inputs.light,
        'bg-user-message': palette.light.userBg,
        'text-user-message': '#15121d',
        'bg-assistant-message': palette.light.assistantBg,
        'text-assistant-message': '#15121d',
      },
    },
  }

  // Full: neon borders with glow.
  const FULL_STYLE: ThemeStyle = {
    ...text,
    UserMessage: {
      ...bubble,
      color: 'text-user-message',
      backgroundColor: 'bg-user-message',
      borderColor: accent,
      shadow: { x: 0, y: 0, blur: 14, color: userGlow },
    },
    AssistantMessage: {
      ...bubble,
      color: 'text-assistant-message',
      backgroundColor: 'bg-assistant-message',
      borderColor: `${secondary}55`,
      shadow: { x: 0, y: 0, blur: 12, color: `${secondary}33` },
    },
    // Each tool call as its own card, so commands stand apart from the prose.
    ToolUse: {
      color: 'text-pro',
      fontFamily: ['code'],
      backgroundColor: 'surface-0',
      borderColor: secondary,
      borderWidth: 1,
      radius: 8,
      paddingX: 12,
      paddingY: 8,
      shadow: { x: 0, y: 0, blur: 10, color: `${secondary}55` },
    },
  }

  // Subtle: same palette, no glow, quiet borders.
  const SUBTLE_STYLE: ThemeStyle = {
    ...text,
    UserMessage: { ...bubble, color: 'text-user-message', backgroundColor: 'bg-user-message', borderColor: subtleBorder, shadow: 'none' },
    AssistantMessage: { ...bubble, color: 'text-assistant-message', backgroundColor: 'bg-assistant-message', borderColor: `${secondary}33`, shadow: 'none' },
    ToolUse: {
      color: 'text-pro',
      fontFamily: ['code'],
      backgroundColor: 'surface-0',
      borderColor: `${secondary}55`,
      borderWidth: 1,
      radius: 8,
      paddingX: 12,
      paddingY: 6,
      shadow: 'none',
    },
  }

  return { theme, problems, styles: { full: FULL_STYLE, subtle: SUBTLE_STYLE } }
}

const looks = new Map<string, ReturnType<typeof makeLook>>()

// Built on first use, once per palette.
function lookOf(palette: Palette): ReturnType<typeof makeLook> {
  const known = looks.get(palette.id)

  if (known !== undefined) {
    return known
  }
  const made = makeLook(palette)
  looks.set(palette.id, made)

  return made
}

const scenes = new Map<string, string>()

// Built on first use, once per palette.
function sceneFor(palette: Palette): string {
  const known = scenes.get(palette.id) ?? drawScene(sceneColorsOf(palette))
  scenes.set(palette.id, known)

  return known
}

// A backdrop picture: in dark mode the glow where one is given, otherwise BACKDROP's gradient
// again with the colors its palette names stand for. Light mode always keeps the gradient.
function overDay(palette: Palette, aura: string | undefined): string {
  const { theme } = lookOf(palette)
  const css = (mode: 'light' | 'dark'): string => {
    const inputs: Readonly<Record<string, string | undefined>> = { ...theme.inputs[mode] }
    const isDark = mode === 'dark'
    const colors: Readonly<Record<string, string | undefined>> = {
      'surface-0': inputs[isDark ? 'gray-900' : 'gray-20'],
      'surface-1': inputs[isDark ? 'gray-850' : 'gray-10'],
      'bg-accent': inputs[isDark ? 'role-accent-800' : 'role-accent-100'],
    }

    return BACKDROP.backdrop.gradient.stops.map((stop, index) => `.s${index}{stop-color:${colors[stop.color]}}`).join('')
  }
  const stops = BACKDROP.backdrop.gradient.stops.map((stop, index) => `<stop class="s${index}" offset="${stop.at}"/>`).join('')

  const open = '<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%"'
  const linear = `<linearGradient id="g" x1="0" y1="0" x2="0" y2="1">${stops}</linearGradient>`
  if (aura === undefined) {
    return (
      `${open} viewBox="0 0 1 1" preserveAspectRatio="none">` +
      `<style>${css('dark')}@media (prefers-color-scheme: light){${css('light')}}</style>` +
      `<defs>${linear}</defs><rect width="1" height="1" fill="url(#g)"/></svg>`
    )
  }

  // Light mode keeps the calm gradient, laid over the glow.
  return (
    `${open}><style>${css('light')}.day{display:none}` +
    '@media (prefers-color-scheme: light){.day{display:inline}.night{display:none}}</style>' +
    `<g class="night">${aura}</g><g class="day"><defs>${linear}</defs><rect width="100%" height="100%" fill="url(#g)"/></g></svg>`
  )
}

// The picture for a backdrop in the colors of the palette in force: the shader's sketch,
// a glow or the sunset; `off` shows what the palette brings by itself.
function previewOf(id: string, palette: Palette): string {
  const { surfaces, textMuted, accent, secondary } = palette
  const animated = animatedId(id)

  if (animated !== undefined) {
    return drawStill(animated, { night: surfaces[0], ground: surfaces[1], accent, second: secondary })
  }

  if (id === 'sunset') {
    return sceneFor(palette)
  }

  if (id === 'none') {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%"><rect width="100%" height="100%" fill="${surfaces[0]}"/></svg>`
  }

  if (id.startsWith('glow-')) {
    const glow = id.slice('glow-'.length)

    return overDay(palette, drawAura({ id: glow, surfaces, textMuted }))
  }

  return id === 'gradient' ? overDay(palette, undefined) : gradientFor(palette)
}

const gradients = new Map<string, string>()

function gradientFor(palette: Palette): string {
  const known = gradients.get(palette.id) ?? overDay(palette, drawAura(palette))
  gradients.set(palette.id, known)

  return known
}

// Notification chimes only: when Claude is done, needs an answer, or failed.
// No ambience and no per-tool ticks. The desktop app plays them once the title-bar speaker is on.
const SOUND: ThemeSound = {
  cues: {
    // Finished: a bright rising two-note chime.
    done: {
      layers: [
        { wave: 'bell', notes: ['E5', 'B5'], step: 0.13, release: 0.9, gain: 0.32 },
        { wave: 'triangle', notes: ['E4', 'B4'], step: 0.13, release: 0.5, gain: 0.12 },
      ],
      reverb: 0.3,
    },
    // Needs input: three rising notes, the most noticeable cue.
    ask: {
      layers: [
        { wave: 'bell', notes: ['C6', 'E6', 'G6'], step: 0.11, release: 0.8, gain: 0.36 },
        { wave: 'sine', notes: ['C5', 'E5', 'G5'], step: 0.11, release: 0.4, gain: 0.14 },
      ],
      reverb: 0.25,
    },
    // Error: two falling, darker notes.
    error: {
      layers: [{ wave: 'triangle', notes: ['A4', 'E4'], step: 0.16, release: 0.45, gain: 0.3, filter: { type: 'lowpass', hz: 2000 } }],
    },
    compact: { layers: [{ wave: 'bell', notes: ['G5'], release: 0.6, gain: 0.18 }] },
  },
}

const MODES: readonly Mode[] = ['full', 'subtle', 'off']
const MODE_ALIASES: Readonly<Record<string, Mode>> = { voll: 'full', dezent: 'subtle', aus: 'off', an: 'full', on: 'full' }
const MODE_KEY = 'mode'

function parseMode(value: unknown): Mode | undefined {
  if (typeof value !== 'string') {
    return undefined
  }
  const word = value.trim().toLowerCase()

  return MODES.find(mode => mode === word) ?? MODE_ALIASES[word]
}

function lookFor(palette: Palette, mode: 'full' | 'subtle'): ThemeSetArgs {
  const { theme, styles } = lookOf(palette)

  return { colors: theme, ...BACKDROP, style: styles[mode], sound: SOUND }
}

// The work instance runs with CLAUDE_CONFIG_DIR ending in .claude-work.
async function detectInstance($: EngineInterface): Promise<Instance> {
  const configDir = await $.env.get('CLAUDE_CONFIG_DIR')

  return configDir !== undefined && /\.claude-work[\\/]?$/.test(configDir.trim()) ? 'work' : 'private'
}

// Set once in session.start; /synthwave and the Palette pane reuse it.
let activeInstance: Instance = 'private'

// One key per instance, so a pick in one never changes the other.
function paletteKey(instance: Instance): string {
  return `palette:${instance}`
}

// A stored id this version does not know falls back to the instance's default.
async function readPalette($: EngineInterface, instance: Instance): Promise<Palette> {
  return findPalette(await $.store.get(paletteKey(instance))) ?? defaultPalette(instance)
}

// What this session last applied, so the sync below skips its own changes.
let appliedPaletteId: string | undefined
let appliedMode: Mode | undefined
let appliedBackdrop: BackdropId | StillId = 'off'
let appliedSettings = ''

// One key per instance and setting, like the palette's.
function settingKey(name: 'backdrop' | 'favourites' | 'daytime' | Level): string {
  return `${name}:${activeInstance}`
}

// Everything the backdrop depends on. Off until picked, so an update changes nobody's look.
async function readSettings($: EngineInterface) {
  return {
    choice: parseBackdrop(await $.store.get(settingKey('backdrop'))) ?? ('off' as BackdropChoice),
    favourites: parseFavourites(await $.store.get(settingKey('favourites'))),
    daytime: parseDaytime(await $.store.get(settingKey('daytime'))),
    tempo: parseLevel(await $.store.get(settingKey('tempo'))),
    strength: parseLevel(await $.store.get(settingKey('strength'))),
  }
}

type Settings = Awaited<ReturnType<typeof readSettings>>

// The backdrop to draw right now: a changing choice stands for what it gives at this time.
async function resolveBackdrop($: EngineInterface, { choice, favourites, daytime }: Settings): Promise<BackdropId | StillId> {
  if (choice === 'daily') {
    return backdropOfDay(new Date(await $.clock.now()), favourites)
  }

  return choice === 'daytime' ? daytime[slotOf(new Date(await $.clock.now()))] : choice
}

// What the Palette pane and the shaders draw from: the settings, what shows for them, and
// the time of day whose backdrop a click in the pane sets.
const backdropView = atom(
  { plugin: 'synthwave-84', key: 'backdrop' } as const,
  {
    choice: 'off',
    shown: 'off',
    favourites: [] as string[],
    daytime: parseDaytime(undefined) as Record<string, string>,
    tempo: 1,
    strength: 1,
    editing: 'day',
  },
  { shape: 'backdrop-2' },
)

async function showSettings($: EngineInterface, settings: Settings, shown: BackdropId | StillId): Promise<void> {
  appliedSettings = JSON.stringify(settings)
  appliedBackdrop = shown
  await update($, backdropView, current => ({ ...current, ...settings, shown }))
}

// Mode and attached phone, so the drawings redraw at once when either changes; the palette
// is in paletteChoice. Change the tag when the shape changes, so a reload declines the old one.
const view = atom({ plugin: 'synthwave-84', key: 'view' } as const, { mode: 'full', isMobile: false }, { shape: 'view-1' })

// The full look, then without sound, then without style, for builds that refuse them.
function fallbacks(look: ThemeSetArgs): readonly ThemeSetArgs[] {
  const { sound: _sound, ...withoutSound } = look
  const { style: _style, ...bare } = withoutSound

  return [look, withoutSound, bare]
}

// The looks to try, the wanted one first. `hasScene` says whether the palette's own
// backdrop is a drawing of ours.
function attemptsFor(look: ThemeSetArgs, backdrop: BackdropId | StillId, hasScene: boolean): readonly ThemeSetArgs[] {
  const animated = animatedId(backdrop)

  if (animated !== undefined) {
    return [...fallbacks({ ...look, ...animatedBackdrop(animated) }), ...fallbacks(look)]
  }

  if (backdrop === 'none') {
    const { backdrop: _backdrop, ...bare } = look

    return fallbacks(bare)
  }

  if (backdrop === 'off') {
    return [...(hasScene ? fallbacks({ ...look, ...SCENE_BACKDROP }) : []), ...fallbacks(look)]
  }

  // The plain gradient is the one every look carries.
  return backdrop === 'gradient' ? fallbacks(look) : [...fallbacks({ ...look, ...stillBackdrop(backdrop as StillId) }), ...fallbacks(look)]
}

// Sets the look. With a phone attached or a glow to draw the scene comes first; a build that
// refuses it ends up with the plain gradient.
async function applyMode($: EngineInterface, palette: Palette, mode: Mode): Promise<void> {
  appliedPaletteId = palette.id
  appliedMode = mode
  const settings = await readSettings($)
  await showSettings($, settings, await resolveBackdrop($, settings))
  await update($, view, current => ({ ...current, mode }))

  if (mode === 'off') {
    await $.theme.clear()

    return
  }

  const look = lookFor(palette, mode)
  const { isMobile } = await read($, view)
  const attempts = attemptsFor(look, appliedBackdrop, isMobile || hasAura(palette.id))
  for (const attempt of attempts) {
    try {
      await $.theme.set(attempt)

      return
    } catch (error) {
      $.ui.log(String(error))
    }
  }
}

// What the Palette pane draws from; the atom redraws it on every change.
const paletteChoice = atom({ plugin: 'synthwave-84', key: 'palette' } as const, 'synthwave', { shape: 'palette-1' })
const PANE = 'palette'

// Saves the pick for this instance only and applies it in the current mode.
async function choosePalette($: EngineInterface, palette: Palette): Promise<void> {
  await $.store.set(paletteKey(activeInstance), palette.id)
  await update($, paletteChoice, () => palette.id)
  await applyMode($, palette, parseMode(await $.store.get(MODE_KEY)) ?? 'full')
}

// Applies the settings as stored. Changing one while the look is off turns it on.
async function applyBackdrop($: EngineInterface): Promise<void> {
  let mode = parseMode(await $.store.get(MODE_KEY)) ?? 'full'

  if (mode === 'off') {
    mode = 'full'
    await $.store.set(MODE_KEY, mode)
  }
  await applyMode($, await readPalette($, activeInstance), mode)
}

async function chooseBackdrop($: EngineInterface, choice: BackdropChoice): Promise<void> {
  await $.store.set(settingKey('backdrop'), choice)
  await applyBackdrop($)
}

// A click on a card: with the time of day in charge it fills the slot being edited.
async function pickBackdrop($: EngineInterface, id: BackdropId | StillId): Promise<void> {
  const { daytime, choice } = await readSettings($)

  if (choice !== 'daytime') {
    return chooseBackdrop($, id)
  }
  const { editing } = await read($, backdropView)
  await $.store.set(settingKey('daytime'), { ...daytime, [editing]: id })
  await applyBackdrop($)
}

async function editSlot($: EngineInterface, slot: Slot): Promise<void> {
  await update($, backdropView, current => ({ ...current, editing: slot }))
}

// Turning the daytime mode on starts with the slot of now.
async function chooseDaytime($: EngineInterface): Promise<void> {
  await editSlot($, slotOf(new Date(await $.clock.now())))
  await chooseBackdrop($, 'daytime')
}

async function chooseRandom($: EngineInterface): Promise<BackdropId> {
  const { favourites } = await readSettings($)
  const choice = randomBackdrop((await read($, backdropView)).shown, Math.random(), favourites)
  await chooseBackdrop($, choice)

  return choice
}

// Favourites steer only what comes next, so the look is set again only if today's changes.
async function markFavourite($: EngineInterface, id: BackdropId): Promise<void> {
  const { favourites } = await readSettings($)
  await $.store.set(settingKey('favourites'), toggleFavourite(favourites, id))
  await syncLook($)
}

// Speed and strength reach the running shader as values; no new look is needed.
async function setLevel($: EngineInterface, level: Level, step: number): Promise<void> {
  await $.store.set(settingKey(level), step)
  await syncLook($)
}

// $.theme.set reaches only the session that calls it, so each session follows the stored
// choice of its instance: another session's pick shows up here within one period.
const SYNC_MS = 2000
let syncTimer: Timer | undefined
let isSyncing = false

async function syncLook($: EngineInterface): Promise<void> {
  const palette = await readPalette($, activeInstance)
  const mode = parseMode(await $.store.get(MODE_KEY)) ?? 'full'

  const settings = await readSettings($)
  const shown = await resolveBackdrop($, settings)

  if (palette.id === appliedPaletteId && mode === appliedMode && shown === appliedBackdrop) {
    if (JSON.stringify(settings) !== appliedSettings) {
      await showSettings($, settings, shown)
    }

    return
  }
  await update($, paletteChoice, () => palette.id)
  await applyMode($, palette, mode)
}

// Restarts on a reload, so there is one timer per load.
function startSync($: EngineInterface): void {
  syncTimer?.cancel()
  syncTimer = $.clock.every(SYNC_MS, () => {
    if (isSyncing) {
      return
    }
    isSyncing = true
    void syncLook($)
      .catch(error => $.ui.log(String(error)))
      .finally(() => {
        isSyncing = false
      })
  })
}

async function hasMobile($: EngineInterface): Promise<boolean> {
  return (await $.session.surfaces()).includes('mobile')
}

// Switches the backdrop when the first phone joins or the last one leaves.
async function followMobile($: EngineInterface, isMobile: boolean): Promise<void> {
  if ((await read($, view)).isMobile === isMobile) {
    return
  }

  const palette = await readPalette($, activeInstance)
  const mode = parseMode(await $.store.get(MODE_KEY)) ?? 'full'
  await update($, view, () => ({ mode, isMobile }))
  await update($, paletteChoice, () => palette.id)

  if (mode !== 'off') {
    await applyMode($, palette, mode)
  }
}

// Frames and accents are drawn on mobile in full mode only.
async function isDecorated($: EngineInterface, surface: string): Promise<boolean> {
  return surface === 'mobile' && (await read($, view)).mode === 'full'
}

// The palette in force, as the drawings read it.
async function shownPalette($: EngineInterface): Promise<Palette> {
  return findPalette(await read($, paletteChoice)) ?? defaultPalette(activeInstance)
}

function paletteList(): string {
  return PALETTES.map(palette => palette.id).join(', ')
}

// What each tool call did, by call id, for the context menu.
// Change the tag when the shape changes, so a reload declines the old one.
const labels = atom({ plugin: 'synthwave-84', key: 'labels' } as const, [], { shape: 'labels-1' })
const LABEL_HISTORY = 200
const LABEL_LIMIT = 300

function stringField(input: object, key: string): string | undefined {
  const value: unknown = (input as Record<string, unknown>)[key]

  return typeof value === 'string' && value.length > 0 ? value : undefined
}

// What the call did, in one line: the shell command, the file, or the pattern.
function labelFor(input: object): string {
  const label =
    stringField(input, 'command') ??
    stringField(input, 'file_path') ??
    stringField(input, 'notebook_path') ??
    stringField(input, 'pattern') ??
    stringField(input, 'url') ??
    stringField(input, 'description') ??
    ''

  return label.length > LABEL_LIMIT ? `${label.slice(0, LABEL_LIMIT)}…` : label
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    activeInstance = await detectInstance($)
    const palette = await readPalette($, activeInstance)
    const { problems } = lookOf(palette)
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))

    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }

    await $.command.register({
      name: 'synthwave',
      description: 'Synthwave look: full, subtle or off (no argument cycles), palette <id>, or bg <animated backdrop>',
      argumentHint: 'full | subtle | off | palette <id> | bg daily',
    })
    await $.command.register({ name: 'palette', description: 'Pick colors and backdrop for this instance' })
    await update($, paletteChoice, () => palette.id)
    const isMobile = await hasMobile($)
    await update($, view, current => ({ ...current, isMobile }))
    await applyMode($, palette, parseMode(await $.store.get(MODE_KEY)) ?? 'full')
    startSync($)
    // Clears the entry earlier versions left; the engine keeps it across reloads.
    $.ui.status(undefined)

    return next(e)
  })

  on('command.run', { command: 'synthwave' }, async ($, e) => {
    const current = parseMode(await $.store.get(MODE_KEY)) ?? 'full'
    const argument = e.args.trim()
    const [keyword, paletteId] = argument.split(/\s+/)

    if (keyword?.toLowerCase() === 'palette') {
      const palette = findPalette(paletteId?.toLowerCase())

      if (palette === undefined) {
        return { text: `Unknown palette: "${paletteId ?? ''}". Allowed: ${paletteList()}.`, isTextDisplayOnly: true }
      }
      await choosePalette($, palette)

      return { text: `Palette: ${palette.label}`, isTextDisplayOnly: true }
    }

    if (keyword?.toLowerCase() === 'bg') {
      const wanted = paletteId?.toLowerCase()

      if (wanted === 'random') {
        return { text: `Backdrop: ${await chooseRandom($)}`, isTextDisplayOnly: true }
      }
      const choice = parseBackdrop(wanted)

      if (choice === undefined) {
        const allowed = ['daily', 'daytime', 'random', ...[...BACKDROPS, ...STILLS].map(entry => entry.id)].join(', ')

        return { text: `Unknown backdrop: "${paletteId ?? ''}". Allowed: ${allowed}.`, isTextDisplayOnly: true }
      }
      await (choice === 'daytime' ? chooseDaytime($) : chooseBackdrop($, choice))

      return { text: `Backdrop: ${choice}`, isTextDisplayOnly: true }
    }

    const requested = argument === '' ? MODES[(MODES.indexOf(current) + 1) % MODES.length] : parseMode(argument)

    if (requested === undefined) {
      return { text: `Unknown: "${argument}". Allowed: ${MODES.join(', ')}.`, isTextDisplayOnly: true }
    }

    await $.store.set(MODE_KEY, requested)
    await applyMode($, await readPalette($, activeInstance), requested)

    return { text: `Synthwave: ${requested}`, isTextDisplayOnly: true }
  })

  on('command.run', { command: 'palette' }, async $ => {
    await $.ui.open({ id: PANE, title: 'Palette' })

    return { text: 'Palette', isTextDisplayOnly: true }
  })

  // The picker: one clickable row per palette with its swatches; the terminal gets a list.
  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Button, Text } = $.ui.resolve(e)
    const current = findPalette(await read($, paletteChoice)) ?? defaultPalette(activeInstance)
    const scope = activeInstance === 'work' ? 'Arbeit' : 'Privat'
    const note = <Text dimColor>Gilt nur für diese Instanz ({scope}).</Text>

    if (e.surface === 'terminal') {
      return (
        <Box flexDirection="column">
          {PALETTES.map(palette => (
            <Text bold={palette.id === current.id}>
              {palette.id === current.id ? '› ' : '  '}
              {palette.id} · {palette.label}
            </Text>
          ))}
          <Text dimColor>Wählen mit /synthwave palette &lt;id&gt;</Text>
          <Text dimColor>Hintergrund (nur Desktop-App): /synthwave bg daily | daytime | random | &lt;id&gt;</Text>
          <Text dimColor>{[...BACKDROPS, ...STILLS].map(entry => entry.id).join(', ')}</Text>
          {note}
        </Box>
      )
    }

    const { Svg } = $.ui.resolve(e)
    const view = await read($, backdropView)
    const { choice, editing, favourites, daytime } = view
    const shown = view.shown as BackdropId | StillId
    const isDaily = choice === 'daily'
    const isDaytime = choice === 'daytime'
    // The card a click changes: the slot being edited, or what shows now.
    const marked = isDaytime ? daytime[editing] : shown
    const radio = (isOn: boolean, label: string) => `${isOn ? '●' : '○'} ${label}`

    // A card per backdrop: the picture and its name, one click on either picks it.
    const card = (id: BackdropId | StillId, label: string) => {
      const isCurrent = id === marked
      const favourite = animatedId(id)
      const isFavourite = favourite !== undefined && favourites.includes(favourite)

      return (
        <Box key={`card-${id}`} flexDirection="column" paddingX={1} backgroundColor={isCurrent ? 'surface-3' : undefined} hover={{ backgroundColor: 'surface-2' }}>
          <Button key={`bg-${id}`} label={label} onPress={() => pickBackdrop($, id)}>
            <Box flexDirection="column">
              <Svg source={previewOf(id, current)} alt={`Vorschau ${label}`} width={112} height={63} />
              <Text bold={isCurrent}>{(isCurrent ? '› ' : '') + label}</Text>
            </Box>
          </Button>
          {favourite !== undefined && (
            <Button key={`fav-${id}`} label={isFavourite ? '★ Favorit' : '☆ Favorit'} onPress={() => markFavourite($, favourite)} />
          )}
        </Box>
      )
    }

    return (
      <Box flexDirection="column" gap={1}>
        <Text bold>Farbe</Text>
        <Text dimColor>Hintergrund · Blase · Akzent, dunkel und hell</Text>
        <Box flexDirection="column">
          {PALETTES.map(palette => {
            const isCurrent = palette.id === current.id
            const swatches = [palette.surfaces[0], palette.userBg, palette.accent, palette.light.surfaces[0], palette.light.userBg, palette.light.accent]

            // One click on the whole row picks it; the keyed Box carries the hover and the selected fill.
            return (
              <Box
                key={`row-${palette.id}`}
                width="100%"
                paddingX={1}
                backgroundColor={isCurrent ? 'surface-3' : undefined}
                hover={{ backgroundColor: 'surface-2' }}
              >
                <Button key={palette.id} label={palette.label} onPress={() => choosePalette($, palette)}>
                  <Box gap={1}>
                    <Text bold={isCurrent}>{(isCurrent ? '› ' : '  ') + palette.label.padEnd(15)}</Text>
                    {swatches.map((color, index) => (
                      <Box key={String(index)} width={index === 3 ? 6 : 4} height={1} backgroundColor={color} marginLeft={index === 3 ? 1 : 0} />
                    ))}
                  </Box>
                </Button>
              </Box>
            )
          })}
        </Box>
        <Text bold>Hintergrund</Text>
        <Box gap={1} flexWrap="wrap">
          <Button key="fixed" label={radio(!isDaily && !isDaytime, 'Fest')} onPress={() => chooseBackdrop($, shown)} />
          <Button
            key="daily"
            label={radio(isDaily, 'Täglich wechselnd')}
            onPress={() => chooseBackdrop($, isDaily ? shown : 'daily')}
          />
          <Button key="daytime" label={radio(isDaytime, 'Nach Tageszeit')} onPress={() => chooseDaytime($)} />
          <Button key="random" label="Zufall" onPress={async () => void (await chooseRandom($))} />
        </Box>
        {isDaily && (
          <Text dimColor>
            Heute {labelOf(shown)}, aus {favourites.length > 0 ? `deinen ${favourites.length} Favoriten` : 'allen animierten'}.
          </Text>
        )}
        {isDaytime && (
          <Box flexDirection="column">
            <Text dimColor>Zeit wählen, dann unten den Hintergrund dafür anklicken:</Text>
            {SLOTS.map(slot => (
              <Button
                key={`slot-${slot.id}`}
                label={radio(slot.id === editing, `${slot.label} ab ${slot.from} Uhr: ${labelOf(daytime[slot.id] as BackdropId)}`)}
                onPress={() => editSlot($, slot.id)}
              />
            ))}
          </Box>
        )}
        {(Object.keys(LEVELS) as Level[]).map(level => (
          <Box key={level} gap={1} flexWrap="wrap">
            <Text>{LEVELS[level].label}</Text>
            {LEVELS[level].steps.map((step, index) => (
              <Button key={`${level}-${index}`} label={radio(view[level] === index, step)} onPress={() => setLevel($, level, index)} />
            ))}
          </Box>
        ))}
        <Text dimColor>Animiert, folgt der Maus. Braucht den Dunkelmodus und schaltet ihn ein.</Text>
        {GROUPS.map(group => (
          <Box key={`group-${group}`} flexDirection="column">
            <Text bold>{group}</Text>
            <Box flexWrap="wrap" gap={1}>
              {BACKDROPS.filter(entry => entry.group === group).map(entry => card(entry.id, entry.label))}
            </Box>
          </Box>
        ))}
        <Text dimColor>Standbilder</Text>
        <Box flexWrap="wrap" gap={1}>
          {STILLS.map(entry => card(entry.id, entry.label))}
        </Box>
        {note}
      </Box>
    )
  })

  // Remembers each call's command or path.
  on('tool.call', async ($, e, next) => {
    const entry: CallLabel = { id: e.tool_use_id, tool: e.tool, label: labelFor(e) }
    await update($, labels, list => [...list, entry].slice(-LABEL_HISTORY))

    return next(e)
  })

  on('session.attach', { surface: 'mobile' }, async ($, e, next) => {
    await followMobile($, true)

    return next(e)
  }).catch(($, e, next) => next(e))

  on('session.detach', async ($, e, next) => {
    const result = await next(e)

    // A session that ends needs no new look.
    if (e.reason !== 'end') {
      await followMobile($, await hasMobile($))
    }

    return result
  }).catch(($, e, next) => next(e))

  // The animated backdrop: a shader over the palette's still picture, which stays where no
  // shader runs (reduced motion, weak GPU).
  on('ui.render', { component: 'Backdrop' }, async ($, e, next) => {
    if (e.props.plugin !== 'synthwave-84' || !e.props.scene.startsWith(ANIMATED)) {
      return next(e)
    }
    const palette = await shownPalette($)

    if (e.surface === 'mobile') {
      const { Svg } = $.ui.resolve(e)

      return <Svg source={sceneFor(palette)} alt="Synthwave scene" isInteractive />
    }

    if (e.surface !== 'desktop') {
      return next(e)
    }

    const { Shader, Svg } = $.ui.resolve(e)
    const { tempo, strength } = await read($, backdropView)
    const values = { scheme: PALETTES.findIndex(candidate => candidate.id === palette.id), tempo, strength }
    const still = <Svg source={previewOf(e.props.scene.slice(ANIMATED.length), palette)} alt="Synthwave backdrop" />

    switch (e.props.scene.slice(ANIMATED.length)) {
      case 'horizon':
        return (
          <Shader module="./bg-horizon.ts" values={values}>
            {still}
          </Shader>
        )
      case 'aurora':
        return (
          <Shader module="./bg-aurora.ts" values={values}>
            {still}
          </Shader>
        )
      case 'starfield':
        return (
          <Shader module="./bg-starfield.ts" values={values}>
            {still}
          </Shader>
        )
      case 'contour':
        return (
          <Shader module="./bg-contour.ts" values={values}>
            {still}
          </Shader>
        )
      case 'rain':
        return (
          <Shader module="./bg-rain.ts" values={values}>
            {still}
          </Shader>
        )
      case 'tunnel':
        return (
          <Shader module="./bg-tunnel.ts" values={values}>
            {still}
          </Shader>
        )
      case 'lava':
        return (
          <Shader module="./bg-lava.ts" values={values}>
            {still}
          </Shader>
        )
      case 'circuit':
        return (
          <Shader module="./bg-circuit.ts" values={values}>
            {still}
          </Shader>
        )
      case 'crystal':
        return (
          <Shader module="./bg-crystal.ts" values={values}>
            {still}
          </Shader>
        )
      case 'deepsea':
        return (
          <Shader module="./bg-deepsea.ts" values={values}>
            {still}
          </Shader>
        )
      case 'galaxy':
        return (
          <Shader module="./bg-galaxy.ts" values={values}>
            {still}
          </Shader>
        )
      case 'ripples':
        return (
          <Shader module="./bg-ripples.ts" values={values}>
            {still}
          </Shader>
        )
      case 'mesh':
        return (
          <Shader module="./bg-mesh.ts" values={values}>
            {still}
          </Shader>
        )
      case 'veil':
        return (
          <Shader module="./bg-veil.ts" values={values}>
            {still}
          </Shader>
        )
      case 'ink':
        return (
          <Shader module="./bg-ink.ts" values={values}>
            {still}
          </Shader>
        )
      case 'swirl':
        return (
          <Shader module="./bg-swirl.ts" values={values}>
            {still}
          </Shader>
        )
      case 'waves':
        return (
          <Shader module="./bg-waves.ts" values={values}>
            {still}
          </Shader>
        )
      case 'threads':
        return (
          <Shader module="./bg-threads.ts" values={values}>
            {still}
          </Shader>
        )
      case 'dots':
        return (
          <Shader module="./bg-dots.ts" values={values}>
            {still}
          </Shader>
        )
      case 'orb':
        return (
          <Shader module="./bg-orb.ts" values={values}>
            {still}
          </Shader>
        )
      case 'silk':
        return (
          <Shader module="./bg-silk.ts" values={values}>
            {still}
          </Shader>
        )
      case 'shards':
        return (
          <Shader module="./bg-shards.ts" values={values}>
            {still}
          </Shader>
        )
      case 'fibres':
        return (
          <Shader module="./bg-fibres.ts" values={values}>
            {still}
          </Shader>
        )
      default:
        return still
    }
  }).catch(($, e, next) => next(e))

  // A still picture picked in the pane, the same on every surface that draws one.
  on('ui.render', { component: 'Backdrop' }, async ($, e, next) => {
    if (e.props.plugin !== 'synthwave-84' || !e.props.scene.startsWith(STILL) || e.surface === 'terminal') {
      return next(e)
    }
    const { Svg } = $.ui.resolve(e)
    const picture = previewOf(e.props.scene.slice(STILL.length), await shownPalette($))

    return <Svg source={picture} alt="Synthwave backdrop" isInteractive />
  }).catch(($, e, next) => next(e))

  // The scene for the phone; the desktop gets its glow or gradient.
  on('ui.render', { component: 'Backdrop' }, async ($, e, next) => {
    if (e.props.plugin !== 'synthwave-84' || e.props.scene !== SCENE_NAME) {
      return next(e)
    }

    if (e.surface === 'mobile') {
      const { Svg } = $.ui.resolve(e)
      const scene = sceneFor(await shownPalette($))

      return <Svg source={scene} alt="Striped synthwave sun setting behind mountains over a neon grid" isInteractive />
    }

    if (e.surface === 'desktop' || e.surface === 'vscode') {
      const { Svg } = $.ui.resolve(e)
      const gradient = gradientFor(await shownPalette($))

      return <Svg source={gradient} alt="Synthwave gradient" isInteractive />
    }

    return next(e)
  }).catch(($, e, next) => next(e))

  // The person's own prompts in a pink frame; notifications and other senders stay plain.
  on('ui.render', { component: 'UserMessage' }, async ($, e, next) => {
    const { origin, task, from } = e.props
    const isOwn = (origin.kind === 'composer' || origin.kind === 'bridge' || origin.kind === 'sdk') && task === undefined && from === undefined

    if (!isOwn || !(await isDecorated($, e.surface))) {
      return next(e)
    }

    const { Box } = $.ui.resolve(e)

    const { accent } = frameColorsOf(await shownPalette($))

    return (
      <Box borderStyle="round" borderColor={accent} paddingX={1}>
        {await next(e)}
      </Box>
    )
  }).catch(($, e, next) => next(e))

  on('ui.render', { component: 'AssistantMessage' }, async ($, e, next) => {
    if (!(await isDecorated($, e.surface))) {
      return next(e)
    }

    const { Box } = $.ui.resolve(e)

    const { secondary } = frameColorsOf(await shownPalette($))

    return (
      <Box borderStyle="round" borderColor={secondary} paddingX={1}>
        {await next(e)}
      </Box>
    )
  }).catch(($, e, next) => next(e))

  // A card per call with its state. Never red: the failed output already has the red frame.
  on('ui.render', { component: 'ToolUse' }, async ($, e, next) => {
    if (!(await isDecorated($, e.surface))) {
      return next(e)
    }

    const { Box, Text } = $.ui.resolve(e)
    const { isInterrupted, isRunning, isErrored } = e.props
    const [state, color] = isInterrupted ? ['stopped', 'warning'] : isRunning ? ['running…', 'subtle'] : isErrored ? ['failed', 'error'] : ['done', 'success']

    const { secondary } = frameColorsOf(await shownPalette($))

    return (
      <Box flexDirection="column" borderStyle="round" borderColor={secondary} paddingX={1}>
        {await next(e)}
        <Text color={color}>{state}</Text>
      </Box>
    )
  }).catch(($, e, next) => next(e))

  on('ui.render', { component: 'ToolGroup' }, async ($, e, next) => {
    if (!(await isDecorated($, e.surface))) {
      return next(e)
    }

    const { Box } = $.ui.resolve(e)

    const { secondary } = frameColorsOf(await shownPalette($))

    return (
      <Box borderStyle="round" borderColor={secondary} paddingX={1}>
        {await next(e)}
      </Box>
    )
  }).catch(($, e, next) => next(e))

  on('ui.render', { component: 'CommandOutput' }, async ($, e, next) => {
    if (!(await isDecorated($, e.surface))) {
      return next(e)
    }

    const { Box } = $.ui.resolve(e)

    const { secondary } = frameColorsOf(await shownPalette($))

    return (
      <Box borderStyle="round" borderColor={secondary} paddingX={1}>
        {await next(e)}
      </Box>
    )
  }).catch(($, e, next) => next(e))

  on('ui.render', { component: 'PromptHint' }, async ($, e, next) => {
    if (e.props.hint === '' || !(await isDecorated($, e.surface))) {
      return next(e)
    }

    const { Text } = $.ui.resolve(e)

    return <Text color="claude">{e.props.hint}</Text>
  }).catch(($, e, next) => next(e))

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.surface !== 'mobile' || e.props.hasSurvey || e.props.isCollapsed || !(await isDecorated($, e.surface))) {
      return next(e)
    }

    const { Box, Svg } = $.ui.resolve(e)
    const horizon = drawHorizon(frameColorsOf(await shownPalette($)).accent)

    return (
      <Box flexDirection="column">
        {await next(e)}
        <Svg source={horizon} alt="Neon horizon line" height={6} />
      </Box>
    )
  }).catch(($, e, next) => next(e))

  // A failed call's output in a red frame, so failures stand out while scrolling.
  on('ui.render', { component: 'ToolResult' }, async ($, e, next) => {
    if (!e.props.isErrored) {
      return next(e)
    }

    const { Box } = $.ui.resolve(e)
    const result = await next(e)

    return (
      <Box borderStyle="round" borderColor={RED} paddingX={1}>
        {result}
      </Box>
    )
  })

  // Right-click on a tool row: copy its command or path.
  on('ui.render', { component: 'ContextMenu' }, async ($, e, next) => {
    const row = e.props.row

    if (row?.component !== 'ToolUse') {
      return next(e)
    }

    const entry = (await read($, labels)).find(one => one.id === row.requestId)

    if (entry === undefined || entry.label === '') {
      return next(e)
    }

    const { Button } = $.ui.resolve(e)
    const what = entry.tool === 'Bash' || entry.tool === 'PowerShell' ? 'command' : 'text'

    return (
      <Button key="copy" onPress={press => $.ui.copy({ text: entry.label, surface: press.surface })}>
        Copy {what}
      </Button>
    )
  })
}
