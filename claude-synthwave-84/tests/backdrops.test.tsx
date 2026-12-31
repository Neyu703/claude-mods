import { expect, test } from 'claude-code/testing'

import { BACKDROPS, backdropOfDay, parseBackdrop } from '../hooks/backdrops'

test('a backdrop choice is daily, off or a known id', async () => {
  expect(parseBackdrop('daily')).toBe('daily')
  expect(parseBackdrop('off')).toBe('off')
  expect(parseBackdrop('aurora')).toBe('aurora')
  expect(parseBackdrop('neon')).toBe(undefined)
  expect(parseBackdrop(undefined)).toBe(undefined)
})

test('the daily backdrop changes at midnight and repeats after all of them', async () => {
  const day = (n: number) => backdropOfDay(new Date(2026, 0, n, 23, 59))

  expect(day(1)).not.toBe(day(2))
  expect(day(1)).toBe(day(1 + BACKDROPS.length))
  expect(backdropOfDay(new Date(2026, 0, 1, 0, 1))).toBe(day(1))
})
