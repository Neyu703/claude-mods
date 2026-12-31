// Every backdrop one can pick and which one a day gets. The shaders are in bg-<id>.ts.

// Animated, drawn on the GPU; the daily choice runs through these.
export const BACKDROPS = [
  { id: 'horizon', label: 'Horizont' },
  { id: 'aurora', label: 'Polarlicht' },
  { id: 'starfield', label: 'Sternenfeld' },
  { id: 'contour', label: 'Höhenlinien' },
  { id: 'silk', label: 'Seide' },
  { id: 'shards', label: 'Glassplitter' },
  { id: 'fibres', label: 'Geisterfasern' },
] as const

// Pictures that stand still. `off` is whatever the palette brings by itself.
export const STILLS = [
  { id: 'off', label: 'Standard der Palette' },
  { id: 'sunset', label: 'Sonnenuntergang' },
  { id: 'glow-synthwave', label: 'Glut Koralle' },
  { id: 'glow-ozean', label: 'Glut Ozean' },
  { id: 'glow-gift', label: 'Glut Giftgrün' },
  { id: 'glow-violett-eis', label: 'Glut Violett' },
  { id: 'gradient', label: 'Schlichter Verlauf' },
  { id: 'none', label: 'Kein Hintergrund' },
] as const

export type BackdropId = (typeof BACKDROPS)[number]['id']

export type StillId = (typeof STILLS)[number]['id']

export type BackdropChoice = BackdropId | StillId | 'daily'

export function animatedId(value: unknown): BackdropId | undefined {
  return BACKDROPS.find(backdrop => backdrop.id === value)?.id
}

export function parseBackdrop(value: unknown): BackdropChoice | undefined {
  return value === 'daily' ? value : (animatedId(value) ?? STILLS.find(still => still.id === value)?.id)
}

export function labelOf(id: BackdropChoice): string {
  return [...BACKDROPS, ...STILLS].find(entry => entry.id === id)?.label ?? 'Täglich wechselnd'
}

// The same one for a whole local day, the next one the day after.
export function backdropOfDay(date: Date): BackdropId {
  const day = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000

  return (BACKDROPS[day % BACKDROPS.length] ?? BACKDROPS[0]).id
}

// Any animated one but the one showing.
export function randomBackdrop(current: unknown, roll: number): BackdropId {
  const others = BACKDROPS.filter(backdrop => backdrop.id !== current)

  return (others[Math.floor(roll * others.length)] ?? BACKDROPS[0]).id
}
