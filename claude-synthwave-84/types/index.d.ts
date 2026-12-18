// One tool call's command or file path, as the context menu copies it.
export type CallLabel = {
  id: string
  tool: string
  label: string
}

declare module 'claude-code' {
  interface PluginState {
    'synthwave-84': { labels: Shaped<CallLabel[]>; palette: Shaped<string> }
  }
}
