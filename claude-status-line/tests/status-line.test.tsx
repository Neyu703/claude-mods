import { expect, test } from 'claude-code/testing'

test('the values are drawn above the message box', async ($, on) => {
  on('command.register', () => ({ value: { command: 'limit' } }))
  on('session.usage', () => ({ value: { rateLimits: [], context: { window: 200_000, tokens: 50_000 } } }))
  on('env.get', () => ({ value: undefined }))
  on('fs.read', () => ({ deny: 'offline' }))
  on('clock.every', () => ({ value: undefined }))
  on('ui.status', () => ({ value: undefined }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const ui = await $.ui.mount({ plugin: 'status-line', component: 'AbovePrompt', requestId: 'above', surface: 'desktop', props: { hasSurvey: false, bodyColumns: 140 } })

  expect((await ui.find({ type: 'Text', text: /^25 %$/ }))?.text).toBe('25 %')
  expect((await ui.find({ type: 'Text', text: /▰/ }))?.text).toBe('▰▰')
  await ui.unmount()
})

test('both limits show reset and pause when wide', async ($, on) => {
  const resetsAt = new Date(Date.now() + 150 * 60_000).toISOString()
  on('command.register', () => ({ value: { command: 'limit' } }))
  on('session.usage', () => ({ value: { rateLimits: [{ kind: 'five_hour', percentUsed: 80, resetsAt }, { kind: 'seven_day', percentUsed: 30, resetsAt: new Date(Date.now() + 5000 * 60_000).toISOString() }], context: { window: 200_000 } } }))
  on('env.get', () => ({ value: undefined }))
  on('fs.read', () => ({ deny: 'offline' }))
  on('clock.every', () => ({ value: undefined }))
  on('ui.status', () => ({ value: undefined }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const ui = await $.ui.mount({ plugin: 'status-line', component: 'AbovePrompt', requestId: 'above', surface: 'desktop', props: { hasSurvey: false, bodyColumns: 140 } })

  expect((await ui.find({ type: 'Text', text: /⏸/ }))?.text).toBe('⏸ 1:30')
  expect((await ui.find({ type: 'Text', text: /^7d$/ }))?.text).toBe('7d')
  expect((await ui.find({ type: 'Text', text: /3d/ }))?.text).toBe('↻ 3d 11h')
  await ui.unmount()
})

test('tokens count up with every model step', async ($, on) => {
  on('command.register', () => ({ value: { command: 'limit' } }))
  on('session.usage', () => ({ value: { rateLimits: [], context: { window: 200_000 } } }))
  on('env.get', () => ({ value: undefined }))
  on('fs.read', () => ({ deny: 'offline' }))
  on('clock.every', () => ({ value: undefined }))
  on('ui.status', () => ({ value: undefined }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('turn.step', async function* (_, e) {
    const usage = { model: 'test', input_tokens: 1000, output_tokens: 500, cache_creation_input_tokens: 0, cache_read_input_tokens: 0 }

    return { turnId: e.turnId, index: e.index, answer: '', toolUses: [], stopReason: 'end_turn', usage }
  })

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  for await (const _chunk of $.turn.step({ turnId: 'turn', index: 0, model: 'test' })) {
    // drain the stream
  }
  const ui = await $.ui.mount({ plugin: 'status-line', component: 'AbovePrompt', requestId: 'above', surface: 'desktop', props: { hasSurvey: false, bodyColumns: 140 } })

  expect((await ui.find({ type: 'Text', text: /Tok/ }))?.text).toBe('· 1,5k Tok')
  await ui.unmount()
})

test('a narrow window keeps only the percentages and the cost', async ($, on) => {
  const resetsAt = new Date(Date.now() + 150 * 60_000).toISOString()
  on('command.register', () => ({ value: { command: 'limit' } }))
  on('session.usage', () => ({ value: { rateLimits: [{ kind: 'five_hour', percentUsed: 80, resetsAt }], context: { window: 200_000, tokens: 50_000 } } }))
  on('env.get', () => ({ value: undefined }))
  on('fs.read', () => ({ deny: 'offline' }))
  on('clock.every', () => ({ value: undefined }))
  on('ui.status', () => ({ value: undefined }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const ui = await $.ui.mount({ plugin: 'status-line', component: 'AbovePrompt', requestId: 'above', surface: 'desktop', props: { hasSurvey: false, bodyColumns: 50 } })

  expect((await ui.find({ type: 'Text', text: /^80 %$/ }))?.text).toBe('80 %')
  expect(await ui.find({ type: 'Text', text: /▰|↻|⏸/ })).toBe(undefined)
  await ui.unmount()
})

async function mountWithConfigDirectory(configDirectory: string | undefined, $: any, on: any) {
  on('command.register', () => ({ value: { command: 'limit' } }))
  on('session.usage', () => ({ value: { rateLimits: [], context: { window: 200_000 } } }))
  on('env.get', (_: unknown, e: { name: string }) => ({ value: e.name === 'CLAUDE_CONFIG_DIR' ? configDirectory : undefined }))
  on('fs.read', () => ({ deny: 'offline' }))
  on('clock.every', () => ({ value: undefined }))
  on('ui.status', () => ({ value: undefined }))
  on('session.start', (_: unknown, e: { cwd: string }) => ({ cwd: e.cwd }))

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  return $.ui.mount({ plugin: 'status-line', component: 'AbovePrompt', requestId: 'above', surface: 'desktop', props: { hasSurvey: false, bodyColumns: 140 } })
}

test('the work instance is marked [A]', async ($, on) => {
  const ui = await mountWithConfigDirectory('C:\\Users\\h.nguyen\\.claude-work', $, on)

  expect((await ui.find({ type: 'Text', text: /^\[/ }))?.text).toBe('[A]')
  await ui.unmount()
})

test('the private instance is marked [P] when the config directory is .claude or unset', async ($, on) => {
  const ui = await mountWithConfigDirectory('C:\\Users\\h.nguyen\\.claude', $, on)

  expect((await ui.find({ type: 'Text', text: /^\[/ }))?.text).toBe('[P]')
  await ui.unmount()
})

test('without CLAUDE_CONFIG_DIR the instance is [P]', async ($, on) => {
  const ui = await mountWithConfigDirectory(undefined, $, on)

  expect((await ui.find({ type: 'Text', text: /^\[/ }))?.text).toBe('[P]')
  await ui.unmount()
})

test('the /limit text starts with the instance tag', async ($, on) => {
  on('command.register', () => ({ value: { command: 'limit' } }))
  on('session.usage', () => ({ value: { rateLimits: [], context: { window: 200_000 } } }))
  on('env.get', (_: unknown, e: { name: string }) => ({ value: e.name === 'CLAUDE_CONFIG_DIR' ? '/home/me/.claude-work/' : undefined }))
  on('fs.read', () => ({ deny: 'offline' }))
  on('clock.every', () => ({ value: undefined }))
  on('ui.status', () => ({ value: undefined }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const result = await $.command.run({ command: 'limit' })

  expect(JSON.stringify(result)).toMatch(/\[A\] /)
})
