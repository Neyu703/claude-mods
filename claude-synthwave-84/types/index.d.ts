// One tool call of this session, as the band, the log pane and the context menu read it.
export type LogEntry = {
  id: string
  tool: string
  // The shell command or file path, as shown in the log and copied from the menu.
  label: string
  // Null while the call still runs.
  seconds: number | null
  isErrored: boolean
}

declare module 'claude-code' {
  interface PluginState {
    'synthwave-84': { log: Shaped<LogEntry[]> }
  }
}
