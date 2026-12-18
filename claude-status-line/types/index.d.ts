// A rate limit as last read: 'open' is a reading without a reset time.
export type Gauge =
  | { state: 'unknown' }
  | { state: 'reset' }
  | { state: 'open'; percent: number }
  | { state: 'running'; percent: number; elapsedPercent: number; minutesLeft: number; chillMinutes: number }

export type StatusView = {
  instance: 'P' | 'A'
  limit: Gauge
  week: Gauge
  contextTokens: number | undefined
  contextLimit: number
  costText: string
  sessionTokens: number
}

declare module 'claude-code' {
  interface PluginState {
    'status-line': { view: Shaped<StatusView | null> }
  }
}
