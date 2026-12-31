// One tool call's command or file path, as the context menu copies it.
export type CallLabel = {
  id: string
  tool: string
  label: string
}

export type Mode = 'full' | 'subtle' | 'off'

// What the drawings depend on besides the palette.
export type View = {
  mode: Mode
  isMobile: boolean
}

declare module 'claude-code' {
  interface PluginState {
    'synthwave-84': { labels: Shaped<CallLabel[]>; palette: Shaped<string>; view: Shaped<View>; backdrop: Shaped<{
        choice: string
        shown: string
        favourites: string[]
        daytime: Record<string, string>
        tempo: number
        strength: number
        editing: string
      }> }
  }
}
