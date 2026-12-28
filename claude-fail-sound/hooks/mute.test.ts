import { expect, test } from 'claude-code/testing'

test('/fail-sound turns the sound off for good and on again', async ($, on) => {
  const stored = new Map<string, unknown>()
  let clock = 0
  let played = 0
  on('store.get', (_, e) => ({ value: stored.get(e.key) }))
  on('store.set', (_, e) => {
    stored.set(e.key, e.value)
    return { value: undefined }
  })
  on('clock.now', () => ({ value: new Date(2026, 11, 28, 12).getTime() + clock++ * 5_000 }))
  on('ui.toast', () => ({ value: undefined }))
  on('process.run', () => {
    played += 1
    return { value: { exitCode: 0, stdout: '', stderr: '', isStdoutTruncated: false, isStderrTruncated: false } }
  })
  on('tool.call', () => ({ result: {}, isError: true }))
  const fail = () => $.tool.call({ tool: 'Bash', command: 'false' })
  const run = (args: string) => $.command.run({ command: 'fail-sound', args, origin: { kind: 'composer' }, presentation: { isFullscreen: false, columns: 80 } })

  await fail()
  expect(played).toBe(1)

  expect(await run('')).toMatchObject({ text: '🔇 Fail sounds off' })
  await fail()
  expect(played).toBe(1)

  expect(await run('off')).toMatchObject({ text: '🔇 Fail sounds off' })
  expect(await run('')).toMatchObject({ text: '🔊 Fail sounds on' })
  await fail()
  expect(played).toBe(2)
})
