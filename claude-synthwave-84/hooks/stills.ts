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
  mesh: ({ accent, second }) =>
    haze(40, 28, 52, accent, 0.65) + haze(118, 24, 46, second, 0.55) + haze(84, 70, 56, accent, 0.4) + haze(146, 66, 34, second, 0.4),
  veil: ({ accent, second }) =>
    haze(30, 20, 44, accent, 0.4) + haze(100, 34, 60, second, 0.3) + haze(140, 14, 36, accent, 0.25),
  ink: ({ accent, second }) =>
    haze(50, 50, 36, accent, 0.5) +
    haze(106, 38, 40, second, 0.45) +
    line('M10 60C40 20 70 80 96 44S140 20 156 48', accent, 0.5, 6) +
    line('M20 30C50 70 80 10 110 56S150 60 166 34', second, 0.45, 5),
  swirl: ({ accent, second }) =>
    line('M80 45c10 -6 22 4 12 13s-34 6 -34 -10s24 -30 52 -20s30 44 -4 56', accent, 0.6, 9) +
    line('M80 45c-10 6 -22 -4 -12 -13s34 -6 34 10s-24 30 -52 20s-30 -44 4 -56', second, 0.55, 8),
  waves: ({ accent, second }) =>
    [12, 20, 28, 36, 44, 52, 60, 68, 76]
      .map((y, index) => line(`M-5 ${y}C35 ${y - 10} 60 ${y + 12} 90 ${y}S140 ${y - 10} 165 ${y + 4}`, index < 5 ? accent : second, 0.65, 0.7))
      .join(''),
  threads: ({ accent, second }) =>
    Array.from({ length: 10 }, (_, i) => line(`M-5 45C35 45 70 ${8 + i * 8} 110 ${20 + i * 5}S150 ${70 - i * 5} 165 ${30 + i * 3}`, i % 2 ? accent : second, 0.6, 0.6)).join(''),
  dots: ({ accent, second }) =>
    Array.from({ length: 112 }, (_, i) => dot(6 + (i % 16) * 10, 8 + Math.floor(i / 16) * 11, 0.8 + ((i * 5) % 7) * 0.22, i % 16 < 8 ? accent : second, 0.65)).join(''),
  orb: ({ accent, second }) =>
    haze(80, 44, 44, accent, 0.4) + dot(80, 44, 22, accent, 0.45) + haze(88, 38, 18, second, 0.8) +
    `<circle cx="80" cy="44" r="22" fill="none" stroke="${second}" stroke-opacity="0.9"/>`,
  rain: ({ accent, second }) =>
    scatter(40)
      .map(([x, y, depth]) => line(`M${x} ${y % 56}v${8 + depth * 4}`, depth === 1 ? accent : second, 0.7))
      .join('') + line('M0 66H160', accent, 0.6),
  tunnel: ({ accent, second }) =>
    haze(80, 45, 24, accent, 0.5) +
    [10, 22].map(r => `<circle cx="80" cy="45" r="${r}" fill="none" stroke="${accent}" stroke-opacity="0.5"/>`).join('') +
    Array.from({ length: 14 }, (_, i) => {
      const x = Math.cos(i * 0.9)
      const y = Math.sin(i * 0.9)
      const far = 40 + ((i * 13) % 30)

      return line(`M${80 + x * far * 0.55} ${45 + y * far * 0.55}L${80 + x * far} ${45 + y * far}`, second, 0.8, 1.5)
    }).join(''),
  lava: ({ accent, second }) =>
    dot(62, 44, 22, accent, 0.55) + dot(86, 36, 16, accent, 0.55) + dot(122, 62, 13, second, 0.55) + dot(24, 22, 8, second, 0.55),
  circuit: ({ accent, second }) =>
    [12, 30, 48, 62].map((y, i) => line(`M${(i * 23) % 50} ${y}h${60 + i * 12}`, second, 0.4) + dot((i * 23) % 50 + 60 + i * 12, y, 2, accent, 0.9)).join('') +
    [34, 78, 126].map((x, i) => line(`M${x} ${8 + i * 6}v${44 + i * 5}`, second, 0.4) + dot(x, 8 + i * 6, 2, accent, 0.9)).join(''),
  crystal: ({ accent, second }) =>
    line('M0 28L38 18L62 40L44 66L0 58M38 18L52 0M62 40L104 30L124 0M104 30L118 62L96 90M44 66L58 90M118 62L160 52M104 30L160 22', accent, 0.7) +
    haze(84, 48, 34, second, 0.35),
  deepsea: ({ accent, second }) =>
    haze(70, 0, 62, accent, 0.6) +
    line('M-5 30C30 10 50 50 90 30S140 20 170 36', second, 0.35, 2) +
    line('M-5 58C40 40 60 78 100 56S150 50 170 62', second, 0.25, 2) +
    scatter(12)
      .map(([x, y, depth]) => `<circle cx="${x}" cy="${y}" r="${1 + depth * 0.6}" fill="none" stroke="${second}" stroke-opacity="0.7"/>`)
      .join(''),
  galaxy: ({ accent, second }) =>
    haze(80, 45, 18, accent, 0.9) +
    line('M80 45c14 -8 30 2 20 14s-46 12 -50 -6s28 -34 62 -24', accent, 0.55, 2) +
    line('M80 45c-14 8 -30 -2 -20 -14s46 -12 50 6s-28 34 -62 24', second, 0.55, 2) +
    scatter(30)
      .map(([x, y]) => dot(x, y, 0.5, second, 0.8))
      .join(''),
  ripples: ({ accent, second }) =>
    [6, 14, 22, 30].map((r, i) => `<circle cx="56" cy="40" r="${r}" fill="none" stroke="${accent}" stroke-opacity="${0.8 - i * 0.17}"/>`).join('') +
    [6, 14, 22].map((r, i) => `<circle cx="112" cy="54" r="${r}" fill="none" stroke="${second}" stroke-opacity="${0.7 - i * 0.18}"/>`).join(''),
}

export function drawStill(id: BackdropId, colors: StillColors): string {
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice">' +
    `<rect width="160" height="90" fill="${colors.night}"/>${SKETCHES[id](colors)}` +
    `<linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0.72" stop-color="${colors.ground}" stop-opacity="0"/>` +
    `<stop offset="1" stop-color="${colors.ground}"/></linearGradient><rect width="160" height="90" fill="url(#floor)"/></svg>`
  )
}
