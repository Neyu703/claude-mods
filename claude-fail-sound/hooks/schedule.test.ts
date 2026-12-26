import { expect, test } from 'claude-code/testing'
import { isLoud, parseDays, parseTime, readSchedule } from './schedule'

// 21 December 2026 is a Monday
const at = (day: number, hour: number, minute = 0): number => new Date(2026, 11, day, hour, minute).getTime()

test('Monday to Friday, 6 to 22', () => {
  const schedule = readSchedule({ days: 'mon-fri', from: '06:00', to: '22:00' })
  expect(isLoud(schedule, at(21, 5, 59))).toBe(false)
  expect(isLoud(schedule, at(21, 6))).toBe(true)
  expect(isLoud(schedule, at(25, 21, 59))).toBe(true)
  expect(isLoud(schedule, at(25, 22))).toBe(false)
  expect(isLoud(schedule, at(26, 12))).toBe(false)
  expect(isLoud(schedule, at(27, 12))).toBe(false)
})

test('a span over midnight belongs to the day it starts on', () => {
  const schedule = readSchedule({ days: 'fri', from: '20', to: '2:30' })
  expect(isLoud(schedule, at(25, 1))).toBe(false)
  expect(isLoud(schedule, at(25, 20))).toBe(true)
  expect(isLoud(schedule, at(26, 2, 29))).toBe(true)
  expect(isLoud(schedule, at(26, 2, 30))).toBe(false)
  expect(isLoud(schedule, at(26, 20))).toBe(false)
})

test('equal times mean the whole day', () => {
  const schedule = readSchedule({ days: 'sat, sun', from: '0:00', to: '0:00' })
  expect(isLoud(schedule, at(26, 0))).toBe(true)
  expect(isLoud(schedule, at(27, 23, 59))).toBe(true)
  expect(isLoud(schedule, at(21, 12))).toBe(false)
})

test('missing or unreadable options fall back to every day, 6 to 22', () => {
  for (const options of [{}, { days: 'someday', from: 'early', to: '25:00' }]) {
    const schedule = readSchedule(options)
    expect(schedule.days.size).toBe(7)
    expect(schedule.from).toBe(360)
    expect(schedule.to).toBe(1320)
  }
})

test('days and times are read leniently', () => {
  expect([...(parseDays('Fri-Mon') ?? [])].join()).toBe('5,6,0,1')
  expect([...(parseDays('Monday, wed') ?? [])].join()).toBe('1,3')
  expect(parseDays('mon-wed-fri')).toBe(undefined)
  expect(parseTime('24:00')).toBe(1440)
  expect(parseTime('6:75')).toBe(undefined)
})
