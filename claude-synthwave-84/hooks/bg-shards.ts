// A winding stream of glass splinters that step aside from the pointer. Generated palette table and helpers are repeated in every file: a shader cannot import.
import { abs, buffer, cos, dot, dt, exp, first, floor, fract, length, mix, picture, pointers, range, res, shader, sin, smoothstep, step, table, values, vec2, vec3, vec4 } from 'claude-code/shader'
import type { Buffer, vec2 as Vec2, vec3 as Vec3 } from 'claude-code/shader'

const { scheme, tempo, strength } = values({ scheme: [0, 7], tempo: [0, 2], strength: [0, 2] })

// Ground, surface, accent and second accent of each palette, in the order of PALETTES.
const COLORS = table([
  // synthwave
  [0.114, 0.102, 0.169], [0.141, 0.106, 0.184], [1.000, 0.494, 0.859], [0.212, 0.976, 0.965],
  // gift
  [0.051, 0.086, 0.063], [0.067, 0.114, 0.078], [0.224, 1.000, 0.078], [0.212, 0.976, 0.965],
  // ozean
  [0.031, 0.090, 0.110], [0.043, 0.125, 0.149], [0.000, 0.898, 1.000], [0.420, 0.706, 1.000],
  // amber
  [0.102, 0.067, 0.035], [0.141, 0.094, 0.063], [1.000, 0.690, 0.000], [1.000, 0.478, 0.271],
  // blutrot
  [0.102, 0.039, 0.055], [0.141, 0.063, 0.082], [1.000, 0.122, 0.239], [1.000, 0.302, 0.427],
  // violett-eis
  [0.047, 0.063, 0.125], [0.071, 0.094, 0.188], [0.714, 0.612, 1.000], [0.486, 0.969, 0.878],
  // cyber-gelb
  [0.055, 0.059, 0.031], [0.082, 0.086, 0.047], [0.961, 1.000, 0.227], [0.212, 0.976, 0.965],
  // plasma
  [0.102, 0.039, 0.118], [0.141, 0.059, 0.165], [1.000, 0.000, 0.902], [0.212, 0.976, 0.965],
])

// The scene's own time, so a change of tempo never jumps: half, normal or 1.8 times.
const clock: Buffer = buffer({ size: [1, 1], float: 32 }, () => {
  const speed = tempo < 1 ? mix(0.5, 1, tempo) : mix(1, 1.8, tempo - 1)
  return vec4(first ? 0 : clock.at(vec2(0)).x + dt * speed, 0, 0, 0)
})

// The pointer, eased, and kept while it rests.
const aim: Buffer = buffer({ size: [1, 1], float: 16 }, () => {
  const before = aim.at(vec2(0))
  let goal = vec2(first ? 0.5 : before.z, first ? 0.5 : before.w)
  for (const pointer of pointers) goal = vec2(pointer.where.x, pointer.where.y)
  const now = first ? vec2(0.5, 0.5) : vec2(mix(vec2(before.x, before.y), goal, 1 - exp(-dt * 5)))
  return vec4(now.x, now.y, goal.x, goal.y)
})

function hash(p: Vec2): number {
  const q = vec2(fract(vec2(p * vec2(123.34, 456.21))))
  const r = vec2(q + dot(q, vec2(q + 45.32)))
  return fract(r.x * r.y)
}

function noise(p: Vec2): number {
  const i = vec2(floor(p))
  const f = vec2(fract(p))
  const s = vec2(f * f * vec2(3 - f * 2))
  const low = mix(hash(i), hash(vec2(i + vec2(1, 0))), s.x)
  const high = mix(hash(vec2(i + vec2(0, 1))), hash(vec2(i + vec2(1, 1))), s.x)
  return mix(low, high, s.y)
}

function fbm(p: Vec2): number {
  let value = 0
  let amplitude = 0.5
  let q = vec2(p)
  for (const _ of range(3)) {
    value += amplitude * noise(q)
    q = vec2(q * 2.03)
    amplitude *= 0.5
  }
  return value
}

function draw(uv: Vec2, pointer: Vec2, night: Vec3, accent: Vec3, second: Vec3): Vec3 {
  const now = clock.at(vec2(0)).x
  const aspect = res.x / res.y
  let p = vec2(uv.x * aspect, uv.y)
  const away = vec2(p - vec2(pointer.x * aspect, pointer.y))
  p = vec2(p + away * exp(-dot(away, away) * 14) * 0.22)
  const course = 0.55 + 0.22 * sin(p.x * 2.4 - now * 0.18) + 0.08 * sin(p.x * 5 + now * 0.11)
  const off = (p.y - course) * 3.4
  const stream = exp(-off * off)
  let color = vec3(night + vec3(mix(accent, second, uv.x)) * stream * 0.07)
  for (const i of range(2)) {
    const layer = i + 1
    const q = vec2(p * (7 + layer * 6) - vec2(now * 0.14 * layer, 0.06 * sin(now * 0.2)))
    const cell = vec2(floor(q))
    const seed = hash(vec2(cell + layer * 31))
    const angle = seed * 6.28 + now * (seed - 0.5) * 0.5
    const spot = vec2(fract(q) - 0.5 - vec2(vec2(hash(vec2(cell + 3)), hash(vec2(cell + 9))) - 0.5) * 0.3)
    const local = vec2(spot.x * cos(angle) + spot.y * sin(angle), spot.y * cos(angle) - spot.x * sin(angle))
    const edge = abs(local.x) * 3.2 + abs(local.y) * 1.25 - 0.42
    const present = step(1 - stream * 0.92, seed)
    const body = smoothstep(0.02, -0.02, edge) * present
    const rim = smoothstep(0.05, 0, abs(edge)) * present
    const tone = vec3(mix(accent, second, hash(vec2(cell + 13))))
    const facet = 0.35 + 0.65 * smoothstep(-0.12, 0.12, local.x + local.y * 0.3)
    color = vec3(mix(color, vec3(vec3(mix(tone, vec3(1), 0.18)) * facet), body * (0.35 + layer * 0.22)))
    color = vec3(color + tone * rim * (0.12 + layer * 0.1))
  }
  return color
}

export default shader({
  fps: 30,
  passes: [
    clock,
    aim,
    picture(p => {
      const row = floor(scheme + 0.5) * 4
      const night: Vec3 = COLORS.at(row)
      const ground: Vec3 = COLORS.at(row + 1)
      const at = aim.at(vec2(0))
      const color = draw(p.uv, vec2(at.x, at.y), night, COLORS.at(row + 2), COLORS.at(row + 3))
      // Held back so text stays readable, and ending in the surface the message box has.
      const calm = vec3(mix(night, color, 0.46 + strength * 0.16))
      return vec4(mix(calm, ground, smoothstep(0.3, 0.04, p.uv.y) * 0.5), 1)
    }),
  ],
})
