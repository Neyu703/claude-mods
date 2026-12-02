import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, ThemeMessageRule, ThemeSetArgs, ThemeSound, ThemeStyle } from 'claude-code'

import type { LogEntry } from '../types'
import { makeColors } from './make-colors.js'

// Synthwave '84 palette.
const PINK = '#ff7edb'
const CYAN = '#36f9f6'
const YELLOW = '#fede5d'
const GREEN = '#72f1b8'
const RED = '#fe4450'

// Dark is the neon night; light is a muted slate dusk with teal accents, easy on the eyes.
const { theme: baseTheme, problems } = makeColors({
  label: "Synthwave '84",
  contrast: 'more',
  codeTheme: { dark: 'synthwave-84', light: 'github-light' },
  roles: { accent: PINK, danger: RED, success: GREEN, warning: YELLOW, pro: CYAN },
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
      anchors: {
        'surface-0': '#1d1a2b',
        'surface-1': '#241b2f',
        'surface-2': '#262335',
        'surface-3': '#2a2640',
        'text-primary': '#fdfdfd',
        'text-secondary': '#d6d2ee',
        'text-muted': '#9ea3cf',
      },
    },
    // Tuned brighter than the code palette so diff lines read clearly on the purple surfaces.
    git: { added: '#4ef0a0', removed: '#ff6b78', modified: YELLOW, merged: '#ff8fe0', closed: '#ff8a7e', conflicting: '#ff9a5c', draft: '#b4b9e3' },
  },
})

// In dark mode every app border is a faint wash of gray-0, near white by default.
// Tinting it neon pink turns the app's own frames (code blocks, tool groups) pink.
// The four message colors follow the mode, so the bubbles work in light and dark.
const NEON_BORDER = '#ff8fe0'
const theme: typeof baseTheme = {
  ...baseTheme,
  inputs: {
    ...baseTheme.inputs,
    dark: {
      ...baseTheme.inputs.dark,
      'gray-0': NEON_BORDER,
      'bg-user-message': '#2e1f3e',
      'text-user-message': '#fdfdfd',
      'bg-assistant-message': '#241b2f',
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

// Full: neon borders with glow.
const FULL_STYLE: ThemeStyle = {
  ...text,
  UserMessage: {
    ...bubble,
    color: 'text-user-message',
    backgroundColor: 'bg-user-message',
    borderColor: PINK,
    shadow: { x: 0, y: 0, blur: 14, color: '#ff7edb66' },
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
  UserMessage: { ...bubble, color: 'text-user-message', backgroundColor: 'bg-user-message', borderColor: '#ff7edb55', shadow: 'none' },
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

function lookFor(mode: 'full' | 'subtle'): ThemeSetArgs {
  return { colors: theme, ...BACKDROP, style: mode === 'full' ? FULL_STYLE : SUBTLE_STYLE, sound: SOUND }
}

// Sets the look, dropping sound and then style if this build refuses them.
async function applyMode($: EngineInterface, mode: Mode): Promise<void> {
  if (mode === 'off') {
    await $.theme.clear()

    return
  }

  const full = lookFor(mode)
  const { sound: _sound, ...withoutSound } = full
  const attempts: readonly ThemeSetArgs[] = [full, withoutSound, { colors: theme, ...BACKDROP }]

  for (const look of attempts) {
    try {
      await $.theme.set(look)

      return
    } catch (error) {
      $.ui.log(String(error))
    }
  }
}

// The session's tool calls: the band counts them, the pane lists them, the menu copies them.
// Change the tag when LogEntry's fields change, so a reload declines the old shape.
const log = atom({ plugin: 'synthwave-84', key: 'log' } as const, [], { shape: 'log-1' })
const LOG_LIMIT = 200
const LOG_PANE = 'synthwave-log'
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

function shortLabel(entry: LogEntry, length: number): string {
  const firstLine = entry.label.split('\n')[0] ?? ''

  return firstLine.length > length ? `${firstLine.slice(0, length)}…` : firstLine
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))

    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }

    await $.command.register({
      name: 'synthwave',
      description: 'Synthwave look: full, subtle or off (no argument cycles)',
      argumentHint: 'full | subtle | off',
    })
    await $.command.register({ name: 'synthwave-log', description: 'Show the tool calls of this session in a side pane' })
    await applyMode($, parseMode(await $.store.get(MODE_KEY)) ?? 'full')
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
    await applyMode($, requested)

    return { text: `Synthwave: ${requested}`, isTextDisplayOnly: true }
  })

  on('command.run', { command: 'synthwave-log' }, async $ => {
    await $.ui.open({ id: LOG_PANE, title: 'Commands' })

    return { text: 'Command log opened.', isTextDisplayOnly: true }
  })

  // Records each call and how long it took.
  on('tool.call', async ($, e, next) => {
    const startedAt = await $.clock.now()
    const entry: LogEntry = { id: e.tool_use_id, tool: e.tool, label: labelFor(e), seconds: null, isErrored: false }
    await update($, log, list => [...list, entry].slice(-LOG_LIMIT))

    const ran = await next(e)
    const seconds = Math.round(((await $.clock.now()) - startedAt) / 1000)
    const isErrored = ran.deny !== undefined || ran.isError === true
    await update($, log, list => list.map(one => (one.id === entry.id ? { ...one, seconds, isErrored } : one)))

    return ran
  })

  // A slim row above the message box: calls and failures so far, and a button to the log.
  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const list = await read($, log)

    if (e.props.hasSurvey || list.length === 0) {
      return next(e)
    }

    const failed = list.filter(entry => entry.isErrored).length
    const running = list.filter(entry => entry.seconds === null).length
    const { Box, Button, Text } = $.ui.resolve(e)

    return (
      <Box gap={1}>
        <Text color={PINK}>▲</Text>
        <Text dimColor>{list.length} {list.length === 1 ? 'command' : 'commands'}</Text>
        {running > 0 && <Text color={CYAN}>· {running} running</Text>}
        {failed > 0 && <Text color={RED}>· {failed} failed</Text>}
        <Button key="log" label="Log" onPress={() => $.ui.open({ id: LOG_PANE, title: 'Commands' })} />
      </Box>
    )
  })

  // The side pane: the latest calls, newest last, failures in red.
  on('ui.render', { component: 'Pane', requestId: LOG_PANE }, async ($, e) => {
    const { Box, Text } = $.ui.resolve(e)
    const list = await read($, log)
    const room = Math.max(1, (e.viewport?.rows ?? 30) - 2)
    const width = Math.max(20, e.props.bodyColumns - 14)

    return (
      <Box flexDirection="column">
        {list.length === 0 && <Text dimColor>No commands yet.</Text>}
        {list.slice(-room).map(entry => (
          <Box key={entry.id} gap={1}>
            <Text color={entry.seconds === null ? CYAN : entry.isErrored ? RED : GREEN}>
              {entry.seconds === null ? '…' : entry.isErrored ? '✗' : '✓'}
            </Text>
            <Text dimColor>{entry.tool}</Text>
            <Text wrap="truncate-end">{shortLabel(entry, width)}</Text>
            {entry.seconds !== null && entry.seconds >= 1 && <Text dimColor>{entry.seconds}s</Text>}
          </Box>
        ))}
      </Box>
    )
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

    const entry = (await read($, log)).find(one => one.id === row.requestId)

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
