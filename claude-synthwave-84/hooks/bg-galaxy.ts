// A turning spiral galaxy seen at a slant; the pointer tilts it. Generated palette table and helpers are repeated in every file: a shader cannot import.
import { atan, buffer, cos, dot, dt, exp, first, floor, fract, length, log, mix, picture, pointers, pow, range, res, shader, sin, smoothstep, step, table, values, vec2, vec3, vec4 } from 'claude-code/shader'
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
  const raw = vec2((uv.x - 0.5) * aspect - (pointer.x - 0.5) * 0.08, uv.y - 0.5 - (pointer.y - 0.5) * 0.08)
  const p = vec2(raw.x * 0.94 - raw.y * 0.34, (raw.x * 0.34 + raw.y * 0.94) * (1.7 + (pointer.y - 0.5) * 0.6))
  const radius = length(p) + 0.001
  const angle = atan(p.y, p.x)
  const arm = pow(0.5 + 0.5 * cos(angle * 2 + log(radius) * 7 - now * 0.35), 2)
  const turn = angle - now * 0.06 + log(radius) * 1.2
  const dust = fbm(vec2(cos(turn) * radius * 9, sin(turn) * radius * 9))
  const disc = exp(-radius * 3.2)
  const tone = vec3(mix(accent, second, smoothstep(0.08, 0.6, radius)))
  let color = vec3(night + tone * arm * disc * (0.35 + dust) * 1.1)
  color = vec3(color + vec3(mix(accent, vec3(1), 0.45)) * exp(-radius * 14) * 0.8)
  const q = vec2(cos(turn) * radius * 34, sin(turn) * radius * 34)
  const star = step(0.9, hash(vec2(floor(q)))) * smoothstep(0.22, 0, length(vec2(fract(q) - 0.5)))
  color = vec3(color + vec3(mix(vec3(1), tone, 0.4)) * star * (0.2 + arm) * exp(-radius * 1.6))
  return vec3(color + step(0.996, hash(vec2(floor(vec2(uv * res * 0.5))))) * 0.25)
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
      return vec4(mix(calm, ground, smoothstep(0.3, 0.04, p.uv.y) * 0.4), 1)
    }),
  ],
})
