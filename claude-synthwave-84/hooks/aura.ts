// The dark desktop backdrops with a glow of their own: three colours per palette and a fine grain.

import { tint } from './scene'

export type AuraPalette = {
  id: string
  surfaces: readonly [string, string, string, string]
  textMuted: string
}

// Above the 4.5 needed for muted text, since the grain takes some of it away.
const CONTRAST = 5

type Tone = (color: string, share: number) => string

type Aura = (tone: Tone, night: string) => string

const stop = (offset: number, color: string): string => `<stop offset="${offset}" stop-color="${color}"/>`
const fill = (paint: string): string => `<rect width="100%" height="100%" fill="${paint}"/>`
const radial = (cx: string, cy: string, r: string, stops: string): string =>
  `<radialGradient id="aura" cx="${cx}" cy="${cy}" r="${r}">${stops}</radialGradient>`

// The thin line of light, a bowed horizon across the upper part.
const HORIZON = 'M-20 70Q200 30 420 70'
const horizonLine = (width: number, opacity: number): string =>
  `<path d="${HORIZON}" fill="none" stroke="#8ceaef" stroke-opacity="${opacity}" stroke-width="${width}" vector-effect="non-scaling-stroke"/>`

const AURAS: Readonly<Record<string, Aura>> = {
  // Coral, raspberry, aubergine.
  synthwave: (tone, night) =>
    radial('50%', '58%', '65%', stop(0, tone('#ff4d6d', 0.9)) + stop(0.3, tone('#e8306f', 0.9)) + stop(0.62, tone('#5a1f8c', 0.9)) + stop(1, night)) +
    fill(night) +
    fill('url(#aura)'),
  // Aqua, ultramarine, black.
  ozean: tone =>
    radial('50%', '25%', '55%', stop(0, tone('#1f3fd6', 0.85)) + stop(0.55, tone('#1f3fd6', 0.4)) + stop(1, '#030a12')) +
    fill('#030a12') +
    fill('url(#aura)') +
    '<svg y="14%" width="100%" height="14%" viewBox="0 0 400 100" preserveAspectRatio="none" overflow="visible">' +
    horizonLine(10, 0.3) +
    horizonLine(1.4, 0.75) +
    '</svg>',
  // Lime, fuchsia, forest green.
  gift: (tone, night) =>
    '<linearGradient id="aura" x1="0" y1="1" x2="0.9" y2="0">' +
    stop(0, night) +
    stop(0.38, tone('#d72f92', 0.6)) +
    stop(0.55, tone('#04321e', 1)) +
    stop(0.82, tone('#cff367', 0.32)) +
    stop(1, night) +
    '</linearGradient>' +
    fill('url(#aura)'),
  // Ice blue, violet, midnight.
  'violett-eis': tone =>
    radial('50%', '42%', '65%', stop(0, tone('#7450c6', 0.9)) + stop(0.3, tone('#7450c6', 0.9)) + stop(0.65, tone('#7450c6', 0.35)) + stop(1, '#0c0a1c')) +
    fill('#0c0a1c') +
    fill('url(#aura)'),
}

export function hasAura(id: string): boolean {
  return Object.hasOwn(AURAS, id)
}

// The glow, ending in surface 1 so the message bar and the panels meet it seamlessly.
export function drawAura({ id, surfaces, textMuted }: AuraPalette): string | undefined {
  const [night, ground] = surfaces
  const glow = AURAS[id]?.((color, share) => tint(night, color, share, textMuted, CONTRAST), night)

  if (glow === undefined) {
    return undefined
  }

  return (
    glow +
    '<linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">' +
    `<stop offset="0.68" stop-color="${ground}" stop-opacity="0"/><stop offset="0.94" stop-color="${ground}"/></linearGradient>` +
    fill('url(#floor)') +
    '<filter id="grain" x="0" y="0" width="100%" height="100%">' +
    '<feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch"/>' +
    '<feColorMatrix type="saturate" values="0"/></filter>' +
    '<rect width="100%" height="100%" filter="url(#grain)" opacity="0.16" style="mix-blend-mode:overlay"/>'
  )
}
