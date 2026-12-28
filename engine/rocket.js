import {
  T,
  group,
  ink,
  red,
  white,
  cyan,
  yellow,
  steel,
  box,
  cyl,
  beam,
  hoop,
  ball,
  halo,
  sign,
  lit,
  bake,
  remove,
} from './art.js'
import { M, stacks, dims, pads, rockets, fuelCap, capacity } from '../config/gameData.js'
import { enter, diving, riding } from './player.js'
export function transfer(s, dt) {
  const amount = Math.min(s.bag, fuelCap(s) - s.tank, capacity(s) * dt * 1.18)
  if (amount <= 0) return 0
  s.bag = Math.max(0, s.bag - amount)
  s.tank = Math.min(fuelCap(s), s.tank + amount)
  if (s.bag < 1e-6) s.bag = 0
  if (fuelCap(s) - s.tank < 1e-6) s.tank = fuelCap(s)
  return amount
}
export function plan(s) {
  const r = rockets[s.rocket],
    frac = s.tank / r.tank
  const peak = r.peak * frac ** 1.65 * (1 + 0.2 * s.levels[0])
  const target = stacks[s.dim].findLast((a) => peak >= a.altitude)
  return {
    peak,
    y: Math.min(1160, peak / M),
    target,
    burn: r.burn * (0.4 + 0.6 * frac),
    rate: r.rate * dims[s.dim].mult * (1 + 0.35 * s.levels[1]),
  }
}
export function board(p, s) {
  if (p.ground !== -1 || s.tank <= fuelCap(s) * 0.1 || !enter(p, 'BOARDED_COUNTDOWN')) return false
  const [x, z] = pads[p.slot]
  p.flight = { ...plan(s), x, z, height: 0, paid: 0, from: [p.x, p.z], model: s.rocket, dim: s.dim }
  p.walking = false
  p.face = 0
  return true
}
export function eject(p, s, event) {
  if (p.mode !== 'ROCKET_ASCENT') return
  const a = p.flight
  enter(p, 'SKYDIVING')
  p.vy = 1
  p.ground = -2
  p.floor = null
  p.flight = null
  event('eject', a)
}
export function fly(p, s, dt, event) {
  const a = p.flight,
    old = p.time
  p.time += dt
  const [x, z] = pads[p.slot],
    r = rockets[a.model]
  if (p.mode === 'BOARDED_COUNTDOWN') {
    const q = Math.min(1, p.time * 2.4)
    p.x = T.MathUtils.lerp(a.from[0], x, q)
    p.y = q * (r.h * 0.43 + 0.35)
    p.z = T.MathUtils.lerp(a.from[1], z + r.r + 0.36, q)
    if (p.time >= 3) {
      enter(p, 'ROCKET_ASCENT')
      s.flights++
      s.tank = 0
      event('lift')
    } else if (Math.floor(old) !== Math.floor(p.time)) event('count', 3 - Math.floor(p.time))
    return
  }
  const q = Math.min(1, p.time / a.burn),
    rise = q * q * (3 - 2 * q),
    turn = T.MathUtils.smoothstep(rise, 0.08, 0.99)
  a.height = a.y * rise
  // The last stretch bends toward a clear entry point over the destination.
  const dest = a.target
  a.x = T.MathUtils.lerp(x, dest ? dest.x : x, turn)
  a.z = T.MathUtils.lerp(z, dest ? dest.z + 5 : z, turn)
  p.x = a.x
  p.z = a.z + r.r + 0.36
  p.y = a.height + r.h * 0.43 + 0.35
  a.meters = a.peak * rise
  const earned = Math.floor(a.meters * a.rate + 1e-7)
  s.cash += earned - a.paid
  a.paid = earned
  s.best = Math.max(s.best, a.meters)
  s.bestRun = Math.max(s.bestRun, a.meters)
  for (const island of stacks[s.dim])
    if (island.altitude <= a.meters && !s.milestones.includes(8 * s.dim + island.i)) {
      s.milestones.push(8 * s.dim + island.i)
      s.gems += (island.i + 1) * 10 * dims[s.dim].gem
    }
  if (q === 1) eject(p, s, event)
}
function build(parent, i, dim) {
  const { h, r } = rockets[i],
    g = group(parent),
    shell = group(g),
    color = [red, 0x0096fa, 0xff9822, 0x0d78dc, 0xff433d, 0xe77028, 0x142645, 0x795fff][i]
  const skin = [white, 0x333a74, 0xffdb70][dim],
    stripe = dim ? dims[dim].trim : color
  cyl(shell, ink, 0, 0.36, 0, r * 0.79, 0.72, 16, r * 0.59)
  cyl(shell, skin, 0, h * 0.443, 0, r, 0.66 * h, 20)
  cyl(shell, stripe, 0, h * 0.197, 0, r * 1.018, 0.097 * h, 20)
  cyl(shell, ink, 0, h * 0.75, 0, r * 1.02, 0.08 * h, 20)
  cyl(shell, stripe, 0, h * 0.865, 0, r * 1.07, h * 0.21, 20, 0.28 * r)
  ball(shell, stripe, 0, h * 0.965, 0, r * 0.3, 1.3, 1, 1)
  for (let y of [0.112, 0.267, 0.707, 0.777])
    cyl(shell, y > 0.75 ? stripe : ink, 0, h * y, 0, r * 1.035, h * 0.016, 20)
  for (let j = 0; j < 4; j++) {
    let v = group(shell)
    v.rotation.y = (j * Math.PI) / 2
    if (i === 1)
      for (let k = 0; k < 4; k++)
        box(v, k % 2 ? stripe : red, 0, h * (0.34 + k * 0.08), r * 0.99, r * 0.32, h * 0.065, 0.08)
    const fin = group(v)
    fin.rotation.y = i === 3 ? 0.46 : 0
    box(fin, stripe, 0, h * 0.155, r * 1.23, r * 0.245, 0.287 * h, r * 0.76, 0.076).rotation.x = -0.39
    box(fin, ink, 0, h * 0.042, r * 1.45, r * 0.35, h * 0.041, r * 0.73, 0.046)
    const glass = cyl(v, ink, 0, h * 0.61, r * 0.95, r * 0.46, 0.22, 20)
    glass.rotation.x = 1.57
    cyl(v, lit(dim === 1 ? 0xff7af2 : cyan), 0, h * 0.61, r * 1.03 + 0.063, r * 0.335, 0.126, 20).rotation.x =
      1.57
    ball(v, lit(white), -0.105, h * 0.627, r * 1.03 + 0.13, 0.083)
    if (i >= 3 && (j % 2 || i >= 6)) {
      let b = group(v, 0, 0, r * 1.3)
      cyl(b, i === 5 ? 0xfe7224 : skin, 0, h * 0.29, 0, r * 0.36, h * 0.51)
      cyl(b, stripe, 0, h * 0.595, 0, r * 0.36, h * 0.11, 12, 0.02)
      for (let y of [0.08, 0.48]) cyl(b, ink, 0, h * y, 0, r * 0.372, 0.25)
    }
  }
  if (i === 2 || i >= 4)
    for (let k = 0; k < i; k++)
      hoop(shell, dim || i === 7 ? lit(dims[dim].trim) : steel, 0, h * 0.289 + k * 0.21, 0, r + 0.023, 0.049)
  if (i >= 6 || dim === 2)
    for (let side of [-1, 1])
      box(shell, dim ? lit(cyan) : stripe, side * r, h * 0.73, 0, r * 0.81, h * 0.24, 0.23, 0.09).rotation.z =
        -0.42 * side
  if (i === 7) for (let k = 0; k < 3; k++) hoop(shell, lit(cyan), 0, h * 0.74 + k * 0.32, 0, r * 1.62, 0.089)
  sign(
    shell,
    'T−' + String(i + 1).padStart(2, '0'),
    0,
    h * 0.423,
    r + 0.03,
    r * 1.33,
    r * 0.54,
    dim === 1 ? '#ffffff' : '#17284f',
  )
  bake(shell)
  const flame = group(g)
  for (let k = 0; k < 3; k++)
    cyl(
      flame,
      lit([dim ? cyan : 0xff5322, 0xffca25, white][k]),
      0,
      -r * (1.95 - 0.57 * k),
      0,
      0.01,
      r * (4 - 1.14 * k),
      9,
      r * (0.77 + 0.015 * k),
    )
  halo(flame, dim ? cyan : yellow, 0, -r, 0, 6 * r, 0.87)
  bake(flame, false)
  return { g, flame }
}
export class Ship {
  constructor(parent, slot) {
    this.parent = parent
    this.slot = slot
  }
  draw(t, data, fx) {
    const key = data.rocket + ':' + data.dim
    if (this.key !== key) {
      remove(this.g)
      Object.assign(this, build(this.parent, data.rocket, data.dim))
      this.key = key
    }
    const f = data.flight,
      [x, z] = pads[this.slot]
    this.g.position.set(f?.x ?? x, 0.28 + (f?.height || 0), f?.z ?? z)
    this.flame.visible = data.mode === 'ROCKET_ASCENT'
    this.flame.scale.y = 1 + Math.sin(t * 40) * 0.16
    if (this.flame.visible)
      fx.exhaust(this.g.position.x, this.g.position.y, this.g.position.z, rockets[data.rocket].r)
  }
  dispose() {
    remove(this.g)
  }
}
export class CameraRig {
  constructor(cam) {
    this.cam = cam
    this.reset()
  }
  reset() {
    this.yaw = 0
    this.pitch = 0.124
    this.zoom = 8.52
    this.first = true
    this.dip = this.pitch
  }
  update(p, s, dt) {
    const c = this.cam,
      r = rockets[s.rocket],
      f = p.flight,
      air = diving(p),
      ride = riding(p)
    const target = new T.Vector3(p.x, p.y + (ride ? 0.72 : air ? 0.3 : 2.43), p.z)
    const steering = ride ? 0.53 : 0,
      angle = this.yaw + steering
    this.dip = T.MathUtils.lerp(
      this.dip,
      air ? T.MathUtils.clamp(this.pitch + 0.75, 0.12, 1.41) : ride ? 0.18 : this.pitch,
      1 - Math.exp(-dt * 8),
    )
    const d = ride
      ? Math.max(this.zoom, r.h * 1.57)
      : this.zoom * (air ? 1.58 : 1) + (p.ground === -1 && !air ? Math.max(0, r.h - 7) * 0.86 : 0)
    let pos = target
      .clone()
      .add(
        new T.Vector3(
          Math.sin(angle) * Math.cos(this.dip),
          Math.sin(this.dip),
          Math.cos(angle) * Math.cos(this.dip),
        ).multiplyScalar(d),
      )
    if (!ride && !air && p.ground === -1)
      (target.x += Math.cos(this.yaw) * 1.12), (target.z -= Math.sin(this.yaw) * 1.12)
    pos.y = Math.max(0.8, pos.y, p.mode === 'GROUNDED' ? p.y + 0.84 : -Infinity)
    const k = this.first ? 1 : 1 - Math.exp(-dt * (ride ? 23 : 14))
    this.first = false
    c.position.lerp(pos, k)
    if (ride) c.position.y = pos.y
    c.lookAt(target)
    const speed = p.mode === 'ROCKET_ASCENT' ? Math.sin((p.time / f.burn) * Math.PI) : 0
    c.fov = T.MathUtils.lerp(c.fov, (c.aspect < 0.85 ? 76 : 59) + speed * 12, k)
    c.updateProjectionMatrix()
  }
}
