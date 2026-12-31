// The animated desktop backdrops and which one a day gets. The shaders are in bg-<id>.ts.

export const BACKDROPS = [
  { id: 'horizon', label: 'Horizont' },
  { id: 'aurora', label: 'Polarlicht' },
  { id: 'starfield', label: 'Sternenfeld' },
  { id: 'contour', label: 'Höhenlinien' },
  { id: 'silk', label: 'Seide' },
  { id: 'shards', label: 'Glassplitter' },
  { id: 'fibres', label: 'Geisterfasern' },
] as const

export type BackdropId = (typeof BACKDROPS)[number]['id']

export type BackdropChoice = BackdropId | 'daily' | 'off'

export function parseBackdrop(value: unknown): BackdropChoice | undefined {
  return value === 'daily' || value === 'off' ? value : BACKDROPS.find(backdrop => backdrop.id === value)?.id
}

// The same one for a whole local day, the next one the day after.
export function backdropOfDay(date: Date): BackdropId {
  const day = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000

  return (BACKDROPS[day % BACKDROPS.length] ?? BACKDROPS[0]).id
}
