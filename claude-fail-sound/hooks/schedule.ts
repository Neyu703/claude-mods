const WEEKDAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat']
const MINUTES_PER_DAY = 24 * 60

export const DEFAULTS = { days: 'mon-sun', from: '06:00', to: '22:00' } as const

export type Schedule = {
  /** Weekdays with sound, 0 is Sunday. */
  days: ReadonlySet<number>
  /** Minutes after midnight. */
  from: number
  /** Minutes after midnight, not included. Before `from` it means the next morning, equal to it the whole day. */
  to: number
}

/** Reads "6", "6:30" or "22:00"; undefined for anything else. */
export const parseTime = (text: string): number | undefined => {
  const match = /^(\d{1,2})(?::([0-5]\d))?$/.exec(text.trim())
  if (!match) {
    return undefined
  }
  const minutes = Number(match[1]) * 60 + Number(match[2] ?? 0)
  return minutes <= MINUTES_PER_DAY ? minutes : undefined
}

/** Reads "mon-fri", "mon, wed, sat" or "fri-mon"; undefined if a part is no weekday. */
export const parseDays = (text: string): ReadonlySet<number> | undefined => {
  const days = new Set<number>()
  for (const part of text.toLowerCase().split(',')) {
    const [first = -1, last = first, ...rest] = part.split('-').map(name => WEEKDAYS.indexOf(name.trim().slice(0, 3)))
    if (first < 0 || last < 0 || rest.length > 0) {
      return undefined
    }
    for (let day = first; day !== last; day = (day + 1) % 7) {
      days.add(day)
    }
    days.add(last)
  }
  return days
}

/** A missing or unreadable option counts as its default. */
export const readSchedule = (options: Readonly<Record<string, unknown>>): Schedule => {
  const read = <T,>(key: keyof typeof DEFAULTS, parse: (text: string) => T | undefined): T =>
    parse(String(options[key] ?? '')) ?? (parse(DEFAULTS[key]) as T)
  return { days: read('days', parseDays), from: read('from', parseTime), to: read('to', parseTime) }
}

/** Whether sounds play at this moment, in local time. A span over midnight belongs to the day it starts on. */
export const isLoud = ({ days, from, to }: Schedule, timestamp: number): boolean => {
  const now = new Date(timestamp)
  const minute = now.getHours() * 60 + now.getMinutes()
  const today = now.getDay()
  if (from === to) {
    return days.has(today)
  }
  if (from < to) {
    return days.has(today) && minute >= from && minute < to
  }
  return (days.has(today) && minute >= from) || (days.has((today + 6) % 7) && minute < to)
}
