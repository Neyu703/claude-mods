// Every backdrop one can pick and which one a day gets. The shaders are in bg-<id>.ts.

// Animated, drawn on the GPU; the daily choice runs through these.
export const BACKDROPS = [
  { id: 'horizon', label: 'Horizont', group: 'Neon' },
  { id: 'aurora', label: 'Polarlicht', group: 'Natur' },
  { id: 'starfield', label: 'Sternenfeld', group: 'Weltraum' },
  { id: 'contour', label: 'Höhenlinien', group: 'Natur' },
  { id: 'silk', label: 'Seide', group: 'Natur' },
  { id: 'shards', label: 'Glassplitter', group: 'Neon' },
  { id: 'fibres', label: 'Geisterfasern', group: 'Weltraum' },
  { id: 'rain', label: 'Neonregen', group: 'Neon' },
  { id: 'tunnel', label: 'Hyperraum', group: 'Weltraum' },
  { id: 'lava', label: 'Lava', group: 'Natur' },
  { id: 'circuit', label: 'Schaltkreis', group: 'Neon' },
  { id: 'crystal', label: 'Kristall', group: 'Neon' },
  { id: 'deepsea', label: 'Tiefsee', group: 'Natur' },
  { id: 'galaxy', label: 'Galaxie', group: 'Weltraum' },
  { id: 'ripples', label: 'Wellen', group: 'Natur' },
  { id: 'mesh', label: 'Farbfelder', group: 'Ruhig' },
  { id: 'veil', label: 'Schleier', group: 'Ruhig' },
  { id: 'ink', label: 'Tinte im Wasser', group: 'Ruhig' },
  { id: 'swirl', label: 'Farbstrudel', group: 'Ruhig' },
  { id: 'waves', label: 'Linienwellen', group: 'Ruhig' },
  { id: 'threads', label: 'Fäden', group: 'Ruhig' },
  { id: 'dots', label: 'Punktfeld', group: 'Ruhig' },
  { id: 'orb', label: 'Kugel', group: 'Ruhig' },
] as const

// The headings the picker sorts them under.
export const GROUPS = ['Neon', 'Natur', 'Weltraum', 'Ruhig'] as const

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

export type BackdropChoice = BackdropId | StillId | 'daily' | 'daytime'

export function animatedId(value: unknown): BackdropId | undefined {
  return BACKDROPS.find(backdrop => backdrop.id === value)?.id
}

// A backdrop that stands for itself, not for a way of changing.
export function fixedId(value: unknown): BackdropId | StillId | undefined {
  return animatedId(value) ?? STILLS.find(still => still.id === value)?.id
}

export function parseBackdrop(value: unknown): BackdropChoice | undefined {
  return value === 'daily' || value === 'daytime' ? value : fixedId(value)
}

export function labelOf(id: BackdropId | StillId): string {
  return [...BACKDROPS, ...STILLS].find(entry => entry.id === id)?.label ?? id
}

// Stored favourites, in the order of BACKDROPS; unknown ids drop out.
export function parseFavourites(value: unknown): BackdropId[] {
  return Array.isArray(value) ? BACKDROPS.map(backdrop => backdrop.id).filter(id => value.includes(id)) : []
}

export function toggleFavourite(favourites: readonly BackdropId[], id: BackdropId): BackdropId[] {
  return parseFavourites(favourites.includes(id) ? favourites.filter(other => other !== id) : [...favourites, id])
}

// What daily and random pick from: the favourites, or all without any.
function pool(favourites: readonly BackdropId[]): readonly BackdropId[] {
  return favourites.length > 0 ? favourites : BACKDROPS.map(backdrop => backdrop.id)
}

// The same one for a whole local day, the next one the day after.
export function backdropOfDay(date: Date, favourites: readonly BackdropId[] = []): BackdropId {
  const day = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000
  const ids = pool(favourites)

  return ids[day % ids.length] ?? BACKDROPS[0].id
}

// Any animated one but the one showing.
export function randomBackdrop(current: unknown, roll: number, favourites: readonly BackdropId[] = []): BackdropId {
  const ids = pool(favourites)
  const others = ids.filter(id => id !== current)

  return others[Math.floor(roll * others.length)] ?? ids[0] ?? BACKDROPS[0].id
}

export const SLOTS = [
  { id: 'morning', label: 'Morgens', from: 5 },
  { id: 'day', label: 'Tags', from: 11 },
  { id: 'evening', label: 'Abends', from: 18 },
] as const

export type Slot = (typeof SLOTS)[number]['id']

export type Daytime = Readonly<Record<Slot, BackdropId | StillId>>

const DAYTIME: Daytime = { morning: 'aurora', day: 'contour', evening: 'horizon' }

// The evening lasts through the night.
export function slotOf(date: Date): Slot {
  const hour = date.getHours()

  return [...SLOTS].reverse().find(slot => hour >= slot.from)?.id ?? 'evening'
}

export function parseDaytime(value: unknown): Daytime {
  const stored = (typeof value === 'object' && value !== null ? value : {}) as Partial<Record<Slot, unknown>>

  return {
    morning: fixedId(stored.morning) ?? DAYTIME.morning,
    day: fixedId(stored.day) ?? DAYTIME.day,
    evening: fixedId(stored.evening) ?? DAYTIME.evening,
  }
}

// Speed and strength of the shaders in three steps; the middle one is how they were.
export const LEVELS = {
  tempo: { label: 'Tempo', steps: ['ruhig', 'normal', 'lebhaft'] },
  strength: { label: 'Intensität', steps: ['dezent', 'normal', 'kräftig'] },
} as const

export type Level = keyof typeof LEVELS

export function parseLevel(value: unknown): number {
  return value === 0 || value === 2 ? value : 1
}
