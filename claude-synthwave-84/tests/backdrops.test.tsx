import { expect, test } from 'claude-code/testing'

import { BACKDROPS, STILLS, backdropOfDay, labelOf, parseBackdrop, randomBackdrop } from '../hooks/backdrops'
import { drawStill } from '../hooks/stills'

test('a backdrop choice is daily or a known id', async () => {
  expect(parseBackdrop('daily')).toBe('daily')
  expect(parseBackdrop('off')).toBe('off')
  expect(parseBackdrop('glow-ozean')).toBe('glow-ozean')
  expect(parseBackdrop('aurora')).toBe('aurora')
  expect(parseBackdrop('neon')).toBe(undefined)
  expect(parseBackdrop(undefined)).toBe(undefined)
  expect(labelOf('silk')).toBe('Seide')
  expect(labelOf('daily')).toBe('Täglich wechselnd')
})

test('the daily backdrop changes at midnight and repeats after all of them', async () => {
  const day = (n: number) => backdropOfDay(new Date(2026, 0, n, 23, 59))

  expect(day(1)).not.toBe(day(2))
  expect(day(1)).toBe(day(1 + BACKDROPS.length))
  expect(backdropOfDay(new Date(2026, 0, 1, 0, 1))).toBe(day(1))
})

test('random never repeats the one showing', async () => {
  for (const roll of [0, 0.5, 0.999]) {
    expect(randomBackdrop('horizon', roll)).not.toBe('horizon')
  }
  expect(randomBackdrop('off', 0)).toBe('horizon')
})

test('every animated backdrop has a sketch in the given colors', async () => {
  for (const { id } of BACKDROPS) {
    const sketch = drawStill(id, { night: '#000001', ground: '#000002', accent: '#000003', second: '#000004' })

    expect(sketch).toContain('#000001')
    expect(sketch).toContain('</svg>')
  }
  expect(STILLS[0].id).toBe('off')
})
