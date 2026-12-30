// The mobile drawings and the colors they take from a palette.

type Hex = `#${string}`

type Pair = readonly [string, string]
type Triple = readonly [string, string, string]

type Tones = {
  sky: Triple
  halo: Triple
  sun: Triple
  far: Pair
  near: Pair
  ground: Pair
  // The surface the drawing ends in, under the message box.
  base: string
}

export type SceneColors = {
  // Grid and ridge lines: cool is the secondary neon, warm the accent.
  dark: Tones & { cool: string; warm: string }
  light: Tones & { line: string; ray: string; ridge: string; edge: string; hz: string; star: string }
}

export type ScenePalette = {
  id: string
  accent: Hex
  secondary: Hex
  surfaces: readonly [Hex, Hex, Hex, Hex]
  textMuted: Hex
  light: { accent: Hex; surfaces: readonly [Hex, Hex, Hex, Hex] }
}

const LIGHT_MUTED = '#46405a'
// A little above the 4.5 needed, for the layers that add up in the drawing.
const TEXT_CONTRAST = 4.7
const FRAME_CONTRAST = 3

// The hand-tuned colors of the first palette.
const SYNTHWAVE: SceneColors = {
  dark: {
    sky: ['#1d1a2b', '#2b1256', '#58105c'],
    halo: ['#c8148c', '#8c148c', '#5a1478'],
    sun: ['#fff27a', '#ff9a4d', '#ff24ae'],
    far: ['#35105c', '#4a0e58'],
    near: ['#140c2a', '#260e3e'],
    ground: ['#3a0a4e', '#290f44'],
    base: '#241b2f',
    cool: '#1c3c5e',
    warm: '#64166a',
  },
  light: {
    sky: ['#d6d3df', '#d3cde0', '#cdbfdd'],
    halo: ['#6a3fb0', '#6a3fb0', '#6a3fb0'],
    sun: ['#0e7c8c', '#3f62a2', '#6a3fb0'],
    far: ['#c3bbd6', '#cbc4da'],
    near: ['#bdb8d0', '#c9c4d9'],
    ground: ['#cbc3dc', '#d8d4e3'],
    base: '#dddae5',
    line: '#bcafd8',
    ray: '#a6c0cd',
    ridge: '#bbaed8',
    edge: '#a3bfcc',
    hz: '#b9abd8',
    star: '#6a3fb0',
  },
}

const channels = (hex: string): number[] => [1, 3, 5].map(at => parseInt(hex.slice(at, at + 2), 16))

export function mix(from: string, to: string, share: number): string {
  const target = channels(to)

  return `#${channels(from)
    .map((value, index) =>
      Math.round(value + ((target[index] ?? 0) - value) * share)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`
}

function luminance(hex: string): number {
  const [r = 0, g = 0, b = 0] = channels(hex).map(value => (value / 255 <= 0.04045 ? value / 255 / 12.92 : ((value / 255 + 0.055) / 1.055) ** 2.4))

  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(one: string, two: string): number {
  const [high, low] = [luminance(one), luminance(two)].sort((a, b) => b - a) as [number, number]

  return (high + 0.05) / (low + 0.05)
}

// A tint of the ground that leaves muted text readable: weaker until it does.
export function tint(ground: string, color: string, share: number, text: string, minimum = TEXT_CONTRAST): string {
  let strength = share

  while (strength > 0.01 && contrast(text, mix(ground, color, strength)) < minimum) {
    strength *= 0.9
  }

  return mix(ground, color, strength)
}

function derive({ accent, secondary, surfaces, textMuted, light }: ScenePalette): SceneColors {
  const [night, ground] = surfaces
  const [day, floor] = light.surfaces
  const dark = (from: string, color: string, share: number): string => tint(from, color, share, textMuted)
  const pale = (from: string, share: number): string => tint(from, light.accent, share, LIGHT_MUTED)

  return {
    dark: {
      sky: [night, dark(night, accent, 0.12), dark(night, accent, 0.28)],
      halo: [dark(night, accent, 0.7), dark(night, accent, 0.45), dark(night, accent, 0.25)],
      sun: [mix(accent, '#ffffff', 0.65), mix(accent, '#ffffff', 0.25), accent],
      far: [dark(night, accent, 0.2), dark(night, accent, 0.26)],
      near: [mix(night, '#000000', 0.3), dark(night, accent, 0.1)],
      ground: [dark(ground, accent, 0.18), dark(ground, accent, 0.08)],
      base: ground,
      cool: dark(ground, secondary, 0.24),
      warm: dark(ground, accent, 0.34),
    },
    light: {
      sky: [day, pale(day, 0.05), pale(day, 0.12)],
      halo: [pale(day, 0.6), pale(day, 0.6), pale(day, 0.6)],
      sun: [mix(light.accent, '#ffffff', 0.3), light.accent, mix(light.accent, '#000000', 0.2)],
      far: [pale(day, 0.12), pale(day, 0.08)],
      near: [pale(day, 0.17), pale(day, 0.11)],
      ground: [pale(floor, 0.11), pale(floor, 0.05)],
      base: floor,
      line: pale(floor, 0.22),
      ray: pale(floor, 0.18),
      ridge: pale(day, 0.22),
      edge: pale(day, 0.26),
      hz: pale(floor, 0.24),
      star: light.accent,
    },
  }
}

export function sceneColorsOf(palette: ScenePalette): SceneColors {
  return palette.id === 'synthwave' ? SYNTHWAVE : derive(palette)
}

// One frame color for both modes: raw colors don't follow the mode, so it is moved to a
// brightness that stands out from the dark and the light surfaces alike.
function midTone(color: string, darkest: readonly string[], lightest: readonly string[]): string {
  const floor = FRAME_CONTRAST * (Math.max(...darkest.map(luminance)) + 0.05) - 0.05
  const ceiling = (Math.min(...lightest.map(luminance)) + 0.05) / FRAME_CONTRAST - 0.05
  const goal = (floor + ceiling) / 2
  const towards = luminance(color) > goal ? '#000000' : '#ffffff'
  let low = 0
  let high = 1

  for (let step = 0; step < 16; step += 1) {
    const share = (low + high) / 2

    if (luminance(mix(color, towards, share)) > goal === (towards === '#000000')) {
      low = share
    } else {
      high = share
    }
  }

  return mix(color, towards, (low + high) / 2)
}

export function frameColorsOf({ id, accent, secondary, surfaces, light }: ScenePalette): { accent: string; secondary: string } {
  if (id === 'synthwave') {
    return { accent: '#d4409f', secondary: '#2a8c99' }
  }

  const dark = surfaces.slice(0, 2)
  const pale = light.surfaces.slice(0, 2)

  return { accent: midTone(accent, dark, pale), secondary: midTone(secondary, dark, pale) }
}

// A backdrop fills a box of any shape, so the scene has no root viewBox: nested svgs pin
// sun, mountains and grid to a horizon at 34% of the height.
export function drawScene({ dark, light }: SceneColors): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" preserveAspectRatio="xMidYMid slice"><style>.h{animation:d 72s linear infinite}@keyframes d{0%{transform:translateY(46.15px);opacity:0}16.67%{transform:translateY(54.55px);opacity:0.83}33.33%{transform:translateY(66.67px);opacity:1}50%{transform:translateY(85.71px);opacity:1}62.5%{transform:translateY(109.09px);opacity:1}70.83%{transform:translateY(133.33px);opacity:1}79.17%{transform:translateY(171.43px);opacity:1}83.33%{transform:translateY(200px);opacity:1}87.5%{transform:translateY(240px);opacity:1}91.67%{transform:translateY(300px);opacity:1}93.75%{transform:translateY(342.86px);opacity:1}95.83%{transform:translateY(400px);opacity:1}97.92%{transform:translateY(480px);opacity:1}100%{transform:translateY(600px);opacity:1}}@media (prefers-reduced-motion:reduce){.h{animation:none}}@media (prefers-color-scheme:light){.sky0{stop-color:${light.sky[0]}}.sky1{stop-color:${light.sky[1]}}.sky2{stop-color:${light.sky[2]}}.halo0{stop-color:${light.halo[0]}}.halo1{stop-color:${light.halo[1]}}.halo2{stop-color:${light.halo[2]}}.sun0{stop-color:${light.sun[0]}}.sun1{stop-color:${light.sun[1]}}.sun2{stop-color:${light.sun[2]}}.far0{stop-color:${light.far[0]}}.far1{stop-color:${light.far[1]}}.near0{stop-color:${light.near[0]}}.near1{stop-color:${light.near[1]}}.ground0{stop-color:${light.ground[0]}}.ground1{stop-color:${light.ground[1]}}.ground2{stop-color:${light.base}}.fade0{stop-color:${light.base}}.fade1{stop-color:${light.base}}.fade2{stop-color:${light.base}}.fade3{stop-color:${light.base}}.sun0,.sun1,.sun2{stop-opacity:.45}.halo0{stop-opacity:.22}.halo1{stop-opacity:.1}.h{stroke:${light.line}}.ray{stroke:${light.ray}}.ridge{stroke:${light.ridge}}.edge{stroke:${light.edge}}.hz{stroke:${light.hz}}.star{fill:${light.star};fill-opacity:.12}}</style><defs><linearGradient id="sky" x2="0" y2="1"><stop class="sky0" offset="0" stop-color="${dark.sky[0]}" stop-opacity="1"/><stop class="sky1" offset="0.55" stop-color="${dark.sky[1]}" stop-opacity="1"/><stop class="sky2" offset="1" stop-color="${dark.sky[2]}" stop-opacity="1"/></linearGradient><radialGradient id="halo"><stop class="halo0" offset="0.45" stop-color="${dark.halo[0]}" stop-opacity="0.34"/><stop class="halo1" offset="0.7" stop-color="${dark.halo[1]}" stop-opacity="0.18"/><stop class="halo2" offset="1" stop-color="${dark.halo[2]}" stop-opacity="0"/></radialGradient><linearGradient id="sun" gradientUnits="userSpaceOnUse" x1="0" y1="-210" x2="0" y2="0"><stop class="sun0" offset="0" stop-color="${dark.sun[0]}" stop-opacity="1"/><stop class="sun1" offset="0.45" stop-color="${dark.sun[1]}" stop-opacity="1"/><stop class="sun2" offset="1" stop-color="${dark.sun[2]}" stop-opacity="1"/></linearGradient><linearGradient id="far" x2="0" y2="1"><stop class="far0" offset="0" stop-color="${dark.far[0]}" stop-opacity="1"/><stop class="far1" offset="1" stop-color="${dark.far[1]}" stop-opacity="1"/></linearGradient><linearGradient id="near" x2="0" y2="1"><stop class="near0" offset="0" stop-color="${dark.near[0]}" stop-opacity="1"/><stop class="near1" offset="1" stop-color="${dark.near[1]}" stop-opacity="1"/></linearGradient><linearGradient id="ground" x2="0" y2="1"><stop class="ground0" offset="0" stop-color="${dark.ground[0]}" stop-opacity="1"/><stop class="ground1" offset="0.3" stop-color="${dark.ground[1]}" stop-opacity="1"/><stop class="ground2" offset="0.62" stop-color="${dark.base}" stop-opacity="1"/></linearGradient><linearGradient id="fade" x2="0" y2="1"><stop class="fade0" offset="0.22" stop-color="${dark.base}" stop-opacity="0"/><stop class="fade1" offset="0.4" stop-color="${dark.base}" stop-opacity="0.3"/><stop class="fade2" offset="0.51" stop-color="${dark.base}" stop-opacity="0.75"/><stop class="fade3" offset="0.62" stop-color="${dark.base}" stop-opacity="1"/></linearGradient><mask id="slits" maskUnits="userSpaceOnUse" x="-130" y="-210" width="260" height="210"><rect x="-130" y="-210" width="260" height="210" fill="#fff"/><path fill="#000" d="M-130 -128h260v2h-260zM-130 -109h260v3.5h-260zM-130 -91h260v5h-260zM-130 -74h260v6.5h-260zM-130 -57h260v8h-260zM-130 -40h260v9.5h-260zM-130 -22h260v11h-260z"/></mask></defs><rect width="100%" height="34.2%" fill="url(#sky)"/><g><circle class="star" cx="6%" cy="4%" r="1.4" fill="#fff" fill-opacity=".1"/><circle class="star" cx="17%" cy="11%" r="1" fill="#fff" fill-opacity=".1"/><circle class="star" cx="28%" cy="3%" r="1.1" fill="#fff" fill-opacity=".1"/><circle class="star" cx="71%" cy="5%" r="1.2" fill="#fff" fill-opacity=".1"/><circle class="star" cx="83%" cy="2.5%" r="1" fill="#fff" fill-opacity=".1"/><circle class="star" cx="93%" cy="9%" r="1.5" fill="#fff" fill-opacity=".1"/><circle class="star" cx="11%" cy="19%" r="1.1" fill="#fff" fill-opacity=".1"/><circle class="star" cx="89%" cy="18%" r="1.1" fill="#fff" fill-opacity=".1"/><circle class="star" cx="4%" cy="13%" r="0.9" fill="#fff" fill-opacity=".1"/><circle class="star" cx="96%" cy="22%" r="1" fill="#fff" fill-opacity=".1"/><circle class="star" cx="40%" cy="2%" r="0.9" fill="#fff" fill-opacity=".1"/><circle class="star" cx="61%" cy="1.5%" r="1" fill="#fff" fill-opacity=".1"/><circle class="star" cx="22%" cy="16%" r="0.7" fill="#fff" fill-opacity=".1"/><circle class="star" cx="77%" cy="13%" r="0.8" fill="#fff" fill-opacity=".1"/><circle class="star" cx="50%" cy="3.5%" r="0.7" fill="#fff" fill-opacity=".1"/></g><svg width="100%" height="34%" viewBox="-170 -260 340 260" preserveAspectRatio="xMidYMax meet" overflow="visible"><circle cy="-80" r="220" fill="url(#halo)"/><circle cy="-80" r="130" fill="url(#sun)" mask="url(#slits)"/></svg><svg y="23%" width="100%" height="11%" viewBox="0 0 1000 100" preserveAspectRatio="none"><path d="M0 100V34L55 52L110 10L175 58L230 44L300 82L385 70L450 90L500 86L560 92L625 72L690 80L760 40L815 56L885 8L945 46L1000 28V100" fill="url(#far)"/><path class="ridge" d="M0 100V34L55 52L110 10L175 58L230 44L300 82L385 70L450 90L500 86L560 92L625 72L690 80L760 40L815 56L885 8L945 46L1000 28V100" fill="none" stroke="${dark.warm}" stroke-width="1.5" vector-effect="non-scaling-stroke"/><path d="M0 100V62L70 40L130 76L190 66L260 94L360 90L430 98H575L650 90L740 94L805 64L870 78L930 48L1000 68V100" fill="url(#near)"/><path class="edge" d="M0 100V62L70 40L130 76L190 66L260 94L360 90L430 98H575L650 90L740 94L805 64L870 78L930 48L1000 68V100" fill="none" stroke="${dark.cool}" stroke-width="1.5" vector-effect="non-scaling-stroke"/></svg><svg y="34%" width="100%" height="66%" viewBox="0 0 1000 1000" preserveAspectRatio="none"><rect width="1000" height="1000" fill="url(#ground)"/><path class="ray" d="M500 0L-1110 1000M500 0L-995 1000M500 0L-880 1000M500 0L-765 1000M500 0L-650 1000M500 0L-535 1000M500 0L-420 1000M500 0L-305 1000M500 0L-190 1000M500 0L-75 1000M500 0L40 1000M500 0L155 1000M500 0L270 1000M500 0L385 1000M500 0L500 1000M500 0L615 1000M500 0L730 1000M500 0L845 1000M500 0L960 1000M500 0L1075 1000M500 0L1190 1000M500 0L1305 1000M500 0L1420 1000M500 0L1535 1000M500 0L1650 1000M500 0L1765 1000M500 0L1880 1000M500 0L1995 1000M500 0L2110 1000" fill="none" stroke="${dark.warm}" stroke-width="1.3" vector-effect="non-scaling-stroke"/><g fill="none"><path class="h" d="M0 0H1000" transform="translate(0 600)" stroke="${dark.cool}" stroke-width="1.3" vector-effect="non-scaling-stroke" opacity="1" style="animation-delay:-72s"/><path class="h" d="M0 0H1000" transform="translate(0 400)" stroke="${dark.cool}" stroke-width="1.3" vector-effect="non-scaling-stroke" opacity="1" style="animation-delay:-69s"/><path class="h" d="M0 0H1000" transform="translate(0 300)" stroke="${dark.cool}" stroke-width="1.3" vector-effect="non-scaling-stroke" opacity="1" style="animation-delay:-66s"/><path class="h" d="M0 0H1000" transform="translate(0 240)" stroke="${dark.cool}" stroke-width="1.3" vector-effect="non-scaling-stroke" opacity="1" style="animation-delay:-63s"/><path class="h" d="M0 0H1000" transform="translate(0 200)" stroke="${dark.cool}" stroke-width="1.3" vector-effect="non-scaling-stroke" opacity="1" style="animation-delay:-60s"/><path class="h" d="M0 0H1000" transform="translate(0 171.43)" stroke="${dark.cool}" stroke-width="1.3" vector-effect="non-scaling-stroke" opacity="1" style="animation-delay:-57s"/><path class="h" d="M0 0H1000" transform="translate(0 150)" stroke="${dark.cool}" stroke-width="1.3" vector-effect="non-scaling-stroke" opacity="1" style="animation-delay:-54s"/><path class="h" d="M0 0H1000" transform="translate(0 133.33)" stroke="${dark.cool}" stroke-width="1.3" vector-effect="non-scaling-stroke" opacity="1" style="animation-delay:-51s"/><path class="h" d="M0 0H1000" transform="translate(0 120)" stroke="${dark.cool}" stroke-width="1.3" vector-effect="non-scaling-stroke" opacity="1" style="animation-delay:-48s"/><path class="h" d="M0 0H1000" transform="translate(0 109.09)" stroke="${dark.cool}" stroke-width="1.3" vector-effect="non-scaling-stroke" opacity="1" style="animation-delay:-45s"/><path class="h" d="M0 0H1000" transform="translate(0 100)" stroke="${dark.cool}" stroke-width="1.3" vector-effect="non-scaling-stroke" opacity="1" style="animation-delay:-42s"/><path class="h" d="M0 0H1000" transform="translate(0 92.31)" stroke="${dark.cool}" stroke-width="1.3" vector-effect="non-scaling-stroke" opacity="1" style="animation-delay:-39s"/><path class="h" d="M0 0H1000" transform="translate(0 85.71)" stroke="${dark.cool}" stroke-width="1.3" vector-effect="non-scaling-stroke" opacity="1" style="animation-delay:-36s"/><path class="h" d="M0 0H1000" transform="translate(0 80)" stroke="${dark.cool}" stroke-width="1.3" vector-effect="non-scaling-stroke" opacity="1" style="animation-delay:-33s"/><path class="h" d="M0 0H1000" transform="translate(0 75)" stroke="${dark.cool}" stroke-width="1.3" vector-effect="non-scaling-stroke" opacity="1" style="animation-delay:-30s"/><path class="h" d="M0 0H1000" transform="translate(0 70.59)" stroke="${dark.cool}" stroke-width="1.3" vector-effect="non-scaling-stroke" opacity="1" style="animation-delay:-27s"/><path class="h" d="M0 0H1000" transform="translate(0 66.67)" stroke="${dark.cool}" stroke-width="1.3" vector-effect="non-scaling-stroke" opacity="1" style="animation-delay:-24s"/><path class="h" d="M0 0H1000" transform="translate(0 63.16)" stroke="${dark.cool}" stroke-width="1.3" vector-effect="non-scaling-stroke" opacity="1" style="animation-delay:-21s"/><path class="h" d="M0 0H1000" transform="translate(0 60)" stroke="${dark.cool}" stroke-width="1.3" vector-effect="non-scaling-stroke" opacity="1" style="animation-delay:-18s"/><path class="h" d="M0 0H1000" transform="translate(0 57.14)" stroke="${dark.cool}" stroke-width="1.3" vector-effect="non-scaling-stroke" opacity="1" style="animation-delay:-15s"/><path class="h" d="M0 0H1000" transform="translate(0 54.55)" stroke="${dark.cool}" stroke-width="1.3" vector-effect="non-scaling-stroke" opacity="0.83" style="animation-delay:-12s"/><path class="h" d="M0 0H1000" transform="translate(0 52.17)" stroke="${dark.cool}" stroke-width="1.3" vector-effect="non-scaling-stroke" opacity="0.62" style="animation-delay:-9s"/><path class="h" d="M0 0H1000" transform="translate(0 50)" stroke="${dark.cool}" stroke-width="1.3" vector-effect="non-scaling-stroke" opacity="0.42" style="animation-delay:-6s"/><path class="h" d="M0 0H1000" transform="translate(0 48)" stroke="${dark.cool}" stroke-width="1.3" vector-effect="non-scaling-stroke" opacity="0.21" style="animation-delay:-3s"/></g><rect width="1000" height="1000" fill="url(#fade)"/></svg><line class="hz" x1="0" y1="34%" x2="100%" y2="34%" stroke="${dark.warm}" stroke-width="1.5"/></svg>`
}

// A thin neon line for the band above the prompt.
export function drawHorizon(color: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="2000" height="6" viewBox="0 0 2000 6" preserveAspectRatio="none">
<defs><linearGradient id="h">
<stop offset="0" stop-color="${color}" stop-opacity="0"/>
<stop offset=".5" stop-color="${color}"/>
<stop offset="1" stop-color="${color}" stop-opacity="0"/>
</linearGradient></defs>
<rect y="0" width="2000" height="6" fill="url(#h)" opacity=".25"/>
<rect y="2.5" width="2000" height="1" fill="url(#h)"/>
</svg>`
}
