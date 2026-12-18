import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, ThemeMessageRule, ThemeSetArgs, ThemeSound, ThemeStyle } from 'claude-code'

import type { CallLabel } from '../types'
import { makeColors } from './make-colors.js'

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

const bubble: ThemeMessageRule = { radius: 10, padding: 14, borderWidth: 1 }
const text = { Text: { fontSize: 15, lineHeight: 24 }, Heading: { color: 'text-accent' } } as const

type Variant = 'private' | 'work'

// Only the dark accents differ per variant. Work is toxic green; success moves to cyan,
// since mint sits too close to it.
const PURPLE_SURFACES = {
  'surface-0': '#1d1a2b',
  'surface-1': '#241b2f',
  'surface-2': '#262335',
  'surface-3': '#2a2640',
  'text-primary': '#fdfdfd',
  'text-secondary': '#d6d2ee',
  'text-muted': '#9ea3cf',
} as const

// Work swaps the purple night for dark green surfaces.
const GREEN_SURFACES = {
  'surface-0': '#0d1610',
  'surface-1': '#111d14',
  'surface-2': '#142318',
  'surface-3': '#18291c',
  'text-primary': '#fdfdfd',
  'text-secondary': '#d3f0d8',
  'text-muted': '#9fcfa8',
} as const

const VARIANTS = {
  private: {
    label: "Synthwave '84",
    accent: PINK,
    success: GREEN,
    border: '#ff8fe0',
    userGlow: '#ff7edb66',
    userEdge: '#ff7edb55',
    surfaces: PURPLE_SURFACES,
    userBg: '#2e1f3e',
    assistantBg: '#241b2f',
  },
  work: {
    label: "Synthwave '84 · Arbeit",
    accent: '#39ff14',
    success: CYAN,
    border: '#7dff5c',
    userGlow: '#39ff1466',
    userEdge: '#39ff1455',
    surfaces: GREEN_SURFACES,
    userBg: '#17301d',
    assistantBg: '#111d14',
  },
} as const

function makeLook(variant: Variant) {
  const { label, accent, success, border, userGlow, userEdge, surfaces, userBg, assistantBg } = VARIANTS[variant]

  // Dark is the neon night; light is a muted slate dusk with teal accents, easy on the eyes.
  const { theme: baseTheme, problems } = makeColors({
    label,
    contrast: 'more',
    codeTheme: { dark: 'synthwave-84', light: 'github-light' },
    roles: { accent, danger: RED, success, warning: YELLOW, pro: CYAN },
    light: {
      roles: { accent: '#0e7c8c', pro: '#6a3fb0', success: '#1a8a4a', warning: '#a87400', danger: '#c0283f' },
      gray: {
        anchors: {
          'surface-0': '#d6d3df',
          'surface-1': '#dddae5',
          'surface-2': '#e3e1ea',
          'surface-3': '#e3e1ea',
          'text-primary': '#15121d',
          'text-secondary': '#2f2a3c',
          'text-muted': '#46405a',
        },
      },
      git: { added: '#14683a', removed: '#9e1c35', modified: '#6e4a00', merged: '#7d2a8f', closed: '#963d18', conflicting: '#8a3700', draft: '#434870' },
    },
    dark: {
      gray: {
        anchors: surfaces,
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
        'gray-0': border,
        'bg-user-message': userBg,
        'text-user-message': '#fdfdfd',
        'bg-assistant-message': assistantBg,
        'text-assistant-message': '#fdfdfd',
      },
      light: {
        ...baseTheme.inputs.light,
        'bg-user-message': '#cfcbe0',
        'text-user-message': '#15121d',
        'bg-assistant-message': '#e8e6ee',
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
      borderColor: '#36f9f655',
      shadow: { x: 0, y: 0, blur: 12, color: '#36f9f633' },
    },
    // Each tool call as its own card, so commands stand apart from the prose.
    ToolUse: {
      color: 'text-pro',
      fontFamily: ['code'],
      backgroundColor: 'surface-0',
      borderColor: CYAN,
      borderWidth: 1,
      radius: 8,
      paddingX: 12,
      paddingY: 8,
      shadow: { x: 0, y: 0, blur: 10, color: '#36f9f655' },
    },
  }

  // Subtle: same palette, no glow, quiet borders.
  const SUBTLE_STYLE: ThemeStyle = {
    ...text,
    UserMessage: { ...bubble, color: 'text-user-message', backgroundColor: 'bg-user-message', borderColor: userEdge, shadow: 'none' },
    AssistantMessage: { ...bubble, color: 'text-assistant-message', backgroundColor: 'bg-assistant-message', borderColor: '#36f9f633', shadow: 'none' },
    ToolUse: {
      color: 'text-pro',
      fontFamily: ['code'],
      backgroundColor: 'surface-0',
      borderColor: '#36f9f655',
      borderWidth: 1,
      radius: 8,
      paddingX: 12,
      paddingY: 6,
      shadow: 'none',
    },
  }

  return { theme, problems, styles: { full: FULL_STYLE, subtle: SUBTLE_STYLE } }
}

const LOOKS = { private: makeLook('private'), work: makeLook('work') } as const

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

type Mode = 'full' | 'subtle' | 'off'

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

function lookFor(variant: Variant, mode: 'full' | 'subtle'): ThemeSetArgs {
  const { theme, styles } = LOOKS[variant]

  return { colors: theme, ...BACKDROP, style: styles[mode], sound: SOUND }
}

// The work instance runs with CLAUDE_CONFIG_DIR ending in .claude-work.
async function detectVariant($: EngineInterface): Promise<Variant> {
  const configDir = await $.env.get('CLAUDE_CONFIG_DIR')

  return configDir !== undefined && /\.claude-work[\\/]?$/.test(configDir.trim()) ? 'work' : 'private'
}

// Set once in session.start; /synthwave reuses it.
let activeVariant: Variant = 'private'

// Sets the look, dropping sound and then style if this build refuses them.
async function applyMode($: EngineInterface, variant: Variant, mode: Mode): Promise<void> {
  if (mode === 'off') {
    await $.theme.clear()

    return
  }

  const full = lookFor(variant, mode)
  const { sound: _sound, ...withoutSound } = full
  const attempts: readonly ThemeSetArgs[] = [full, withoutSound, { colors: LOOKS[variant].theme, ...BACKDROP }]

  for (const look of attempts) {
    try {
      await $.theme.set(look)

      return
    } catch (error) {
      $.ui.log(String(error))
    }
  }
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
    activeVariant = await detectVariant($)
    const { problems } = LOOKS[activeVariant]
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))

    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }

    await $.command.register({
      name: 'synthwave',
      description: 'Synthwave look: full, subtle or off (no argument cycles)',
      argumentHint: 'full | subtle | off',
    })
    await applyMode($, activeVariant, parseMode(await $.store.get(MODE_KEY)) ?? 'full')
    // Clears the entry earlier versions left; the engine keeps it across reloads.
    $.ui.status(undefined)

    return next(e)
  })

  on('command.run', { command: 'synthwave' }, async ($, e) => {
    const current = parseMode(await $.store.get(MODE_KEY)) ?? 'full'
    const argument = e.args.trim()
    const requested = argument === '' ? MODES[(MODES.indexOf(current) + 1) % MODES.length] : parseMode(argument)

    if (requested === undefined) {
      return { text: `Unknown: "${argument}". Allowed: ${MODES.join(', ')}.`, isTextDisplayOnly: true }
    }

    await $.store.set(MODE_KEY, requested)
    await applyMode($, activeVariant, requested)

    return { text: `Synthwave: ${requested}`, isTextDisplayOnly: true }
  })

  // Remembers each call's command or path.
  on('tool.call', async ($, e, next) => {
    const entry: CallLabel = { id: e.tool_use_id, tool: e.tool, label: labelFor(e) }
    await update($, labels, list => [...list, entry].slice(-LABEL_HISTORY))

    return next(e)
  })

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
