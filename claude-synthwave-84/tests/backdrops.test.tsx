import { expect, test } from 'claude-code/testing'

import {
  BACKDROPS,
  GROUPS,
  STILLS,
  backdropOfDay,
  labelOf,
  parseBackdrop,
  parseDaytime,
  parseFavourites,
  parseLevel,
  randomBackdrop,
  slotOf,
  toggleFavourite,
} from '../hooks/backdrops'
import { drawStill } from '../hooks/stills'

test('a backdrop choice is daily or a known id', async () => {
  expect(parseBackdrop('daily')).toBe('daily')
  expect(parseBackdrop('off')).toBe('off')
  expect(parseBackdrop('glow-ozean')).toBe('glow-ozean')
  expect(parseBackdrop('aurora')).toBe('aurora')
  expect(parseBackdrop('neon')).toBe(undefined)
  expect(parseBackdrop(undefined)).toBe(undefined)
  expect(labelOf('silk')).toBe('Seide')
  expect(parseBackdrop('daytime')).toBe('daytime')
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

test('favourites narrow the daily and the random pick', async () => {
  const favourites = parseFavourites(['silk', 'aurora', 'neon'])

  expect(favourites).toEqual(['aurora', 'silk'])
  expect(parseFavourites('aurora')).toEqual([])
  expect(toggleFavourite(favourites, 'silk')).toEqual(['aurora'])
  expect(toggleFavourite([], 'silk')).toEqual(['silk'])
  expect(favourites).toContain(backdropOfDay(new Date(2026, 0, 1), favourites))
  expect(randomBackdrop('aurora', 0, favourites)).toBe('silk')
  expect(randomBackdrop('silk', 0, ['silk'])).toBe('silk')
})

test('the day has three times, the evening lasting through the night', async () => {
  const at = (hour: number) => slotOf(new Date(2026, 0, 1, hour))

  expect([at(3), at(5), at(11), at(17), at(18)]).toEqual(['evening', 'morning', 'day', 'day', 'evening'])
  expect(parseDaytime({ morning: 'none', day: 'daily' })).toEqual({ morning: 'none', day: 'contour', evening: 'horizon' })
  expect(parseDaytime(null).morning).toBe('aurora')
})

test('a level is one of three steps, the middle by default', async () => {
  expect([parseLevel(0), parseLevel(2), parseLevel(7), parseLevel(undefined)]).toEqual([0, 2, 1, 1])
})

test('every animated backdrop sits under one of the headings', async () => {
  expect(BACKDROPS.every(backdrop => GROUPS.includes(backdrop.group))).toBe(true)
  expect(new Set(BACKDROPS.map(backdrop => backdrop.group)).size).toBe(GROUPS.length)
})
