// A still sketch of each animated backdrop: its preview in the picker, and what shows
// behind the conversation where no shader runs.

import type { BackdropId } from './backdrops'

export type StillColors = { night: string; ground: string; accent: string; second: string }

// Sketches are laid out on 160 × 90.
type Sketch = (colors: StillColors) => string

const line = (d: string, color: string, opacity: number, width = 1): string =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-opacity="${opacity}" stroke-width="${width}"/>`
const dot = (x: number, y: number, r: number, color: string, opacity: number): string =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" fill-opacity="${opacity}"/>`
const haze = (x: number, y: number, r: number, color: string, opacity: number): string =>
  `<radialGradient id="h${x}-${y}"><stop offset="0" stop-color="${color}" stop-opacity="${opacity}"/>` +
  `<stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>` +
  `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#h${x}-${y})"/>`

// Spread points without chance, so a sketch is the same every time.
const scatter = (count: number): ReadonlyArray<readonly [number, number, number]> =>
  Array.from({ length: count }, (_, index) => [(index * 67) % 157, (index * 41) % 83, index % 3] as const)

const SKETCHES: Readonly<Record<BackdropId, Sketch>> = {
  horizon: ({ accent, second }) =>
    haze(80, 36, 46, accent, 0.45) +
    `<path d="M62 52a18 18 0 1 1 36 0z" fill="${accent}"/>` +
    line('M0 52H160', accent, 0.9) +
    [58, 66, 77].map(y => line(`M0 ${y}H160`, second, 0.35)).join('') +
    [-60, -10, 40, 80, 120, 170, 220].map(x => line(`M80 52L${x} 90`, second, 0.35)).join(''),
  aurora: ({ accent, second }) =>
    line('M-10 34Q40 14 80 30T170 22', accent, 0.55, 9) +
    line('M-10 46Q50 30 90 44T170 36', second, 0.45, 8) +
    line('M-10 58Q40 46 90 56T170 50', accent, 0.3, 7),
  starfield: ({ accent, second }) =>
    haze(46, 34, 40, accent, 0.3) +
    haze(118, 58, 36, second, 0.22) +
    scatter(46)
      .map(([x, y, depth]) => dot(x, y, 0.5 + depth * 0.35, depth === 2 ? accent : second, 0.8))
      .join(''),
  contour: ({ accent, second }) =>
    [8, 17, 27, 38].map(r => `<ellipse cx="104" cy="42" rx="${r * 1.5}" ry="${r}" fill="none" stroke="${accent}" stroke-opacity="0.6"/>`).join('') +
    line('M-5 20Q20 40 10 60T34 95', second, 0.5) +
    line('M14 -5Q40 30 30 55T60 95', second, 0.5),
  silk: ({ accent, second }) =>
    haze(112, 30, 56, accent, 0.6) + haze(44, 66, 50, second, 0.45) + line('M-5 70C40 20 90 90 170 24', accent, 0.25, 12),
  shards: ({ accent, second }) =>
    scatter(34)
      .map(([x, , depth], index) => {
        const y = 48 + Math.round(Math.sin(x / 24) * 20) + ((index * 7) % 17) - 8

        return `<path d="M${x} ${y - 4}l2.4 4l-2.4 4l-2.4 -4z" fill="${depth === 0 ? accent : second}" fill-opacity="0.75" transform="rotate(${(index * 37) % 180} ${x} ${y})"/>`
      })
      .join(''),
  fibres: ({ accent, second }) =>
    haze(80, 45, 52, accent, 0.4) +
    [30, 38, 45, 52, 61]
      .map((y, index) => line(`M-5 ${y}C35 ${y - 22 + index * 6} 90 ${y + 20 - index * 5} 165 ${y - 6}`, index % 2 ? accent : second, 0.7))
      .join(''),
}

export function drawStill(id: BackdropId, colors: StillColors): string {
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice">' +
    `<rect width="160" height="90" fill="${colors.night}"/>${SKETCHES[id](colors)}` +
    `<linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0.72" stop-color="${colors.ground}" stop-opacity="0"/>` +
    `<stop offset="1" stop-color="${colors.ground}"/></linearGradient><rect width="160" height="90" fill="url(#floor)"/></svg>`
  )
}
