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
  const ui = await $.ui.mount({ plugin: 'status-line', component: 'AbovePrompt', requestId: 'above', surface: 'desktop', props: { hasSurvey: false } })

  expect((await ui.find({ type: 'Text', text: /Ctx/ }))?.text).toBe('– · – € · 0 Tok · Ctx 50,0k/200,0k 25%')
  await ui.unmount()
})
