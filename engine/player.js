import {
  T,
  ink,
  white,
  red,
  yellow,
  cyan,
  steel,
  group,
  box,
  cyl,
  ball,
  beam,
  hoop,
  halo,
  bake,
  lit,
  remove,
} from './art.js'
import { person } from './suit.js'
import { spawn, capacity, hues } from '../config/gameData.js'

export const transitions = {
  GROUNDED: ['AIRBORNE', 'BOARDED_COUNTDOWN', 'SKYDIVING'],
  AIRBORNE: ['GROUNDED', 'SKYDIVING'],
  BOARDED_COUNTDOWN: ['ROCKET_ASCENT'],
  ROCKET_ASCENT: ['SKYDIVING'],
  SKYDIVING: ['GROUNDED', 'GLIDING'],
  GLIDING: ['GROUNDED', 'SKYDIVING'],
}
export const riding = (p) => p.mode === 'BOARDED_COUNTDOWN' || p.mode === 'ROCKET_ASCENT'
export const diving = (p) => p.mode === 'SKYDIVING' || p.mode === 'GLIDING'
export function enter(p, mode) {
  if (!transitions[p.mode]?.includes(mode)) return false
  p.mode = mode
  p.time = 0
  return true
}
export function pilot(slot = 0) {
  const [x, z] = spawn(slot)
  return {
    x,
    y: 0,
    z,
    slot,
    mode: 'GROUNDED',
    time: 0,
    vy: 0,
    face: 0,
    walking: false,
    ground: -1,
    boost: 0,
    swing: 0,
    flight: null,
    scale: 4.5,
  }
}
export function onSurface(x, z, a) {
  return a.w
    ? Math.abs(x - a.x) <= a.w * 0.5 && Math.abs(z - a.z) <= a.d * 0.5
    : Math.hypot(x - a.x, z - a.z) <= a.r
}
export function swept(prev, end, platforms) {
  let hit = null
  if (end.y > prev.y) return null
  for (const a of platforms) {
    if (prev.y < a.y - 1e-6 || end.y > a.y || (hit && hit.y >= a.y)) continue
    const f = (prev.y - a.y) / (prev.y - end.y || 1)
    if (onSurface(prev.x + (end.x - prev.x) * f, prev.z + (end.z - prev.z) * f, a)) hit = a
  }
  return hit
}
export function jump(p) {
  if (p.mode === 'GROUNDED') {
    enter(p, 'AIRBORNE')
    p.vy = p.jumpSpeed || 10.8
    p.floor = null
  } else if (diving(p)) enter(p, p.mode === 'GLIDING' ? 'SKYDIVING' : 'GLIDING')
}
export function walk(p, dt, dir, s, floors, land) {
  if (riding(p)) return
  p.jumpSpeed = 10.8 * Math.sqrt(1 + s.orbs.filter((n) => Math.floor(n / 3) % 8 === 3).length * 0.1)
  p.time += dt
  p.swing = Math.max(0, p.swing - dt)
  p.boost = Math.max(0, p.boost - dt)
  if (p.floor?.dx) {
    p.x += p.floor.dx
  }
  const gliding = p.mode === 'GLIDING',
    speed =
      (diving(p) ? 12 : 8.3) *
      (gliding ? (s.perks.includes(6) ? 2.7 : 2) : 1) *
      (1 + s.levels[4] * 0.1 + s.orbs.filter((n) => Math.floor(n / 3) % 8 === 0).length * 0.05) *
      (p.boost ? 1.65 : 1)
  p.walking = !!(dir.x || dir.z)
  if (p.walking) {
    let a = Math.atan2(-dir.x, -dir.z) - p.face
    p.face += Math.atan2(Math.sin(a), Math.cos(a)) * (1 - Math.exp(-dt * 20))
  }
  if (p.mode === 'GROUNDED' && (!p.floor || !onSurface(p.x, p.z, p.floor))) {
    enter(p, 'SKYDIVING')
    p.floor = null
  }
  const g = [2, 5].includes(p.ground) && p.mode === 'AIRBORNE' ? 13 : 25
  if (p.mode !== 'GROUNDED') {
    p.vy = Math.max(gliding ? -19 : -38, p.vy - dt * g)
    if (p.mode === 'AIRBORNE' && p.vy < -12) enter(p, 'SKYDIVING')
  }
  const steps = Math.max(1, Math.ceil((Math.max(Math.abs(p.vy), speed) * dt) / 0.5))
  for (let j = 0; j < steps; j++) {
    const prev = { x: p.x, y: p.y, z: p.z },
      h = dt / steps
    p.x += dir.x * speed * h
    p.z += dir.z * speed * h
    p.y += p.vy * h
    if (p.mode === 'GROUNDED') {
      if (!onSurface(p.x, p.z, p.floor)) {
        p.floor = floors.find((a) => Math.abs(a.y - p.y) < 0.001 && onSurface(p.x, p.z, a))
        if (!p.floor) enter(p, 'SKYDIVING')
      }
    } else {
      const a = swept(prev, p, floors)
      if (a) {
        p.y = a.y
        p.vy = 0
        p.ground = a.i
        p.floor = a
        enter(p, 'GROUNDED')
        land(a)
        break
      }
    }
  }
}
function gear(body, hand, tool, pack) {
  const bag = group(body, 0, 1, 0.55),
    c = hues[pack],
    u = group(bag)
  box(u, ink, 0, 0, 0, 0.83, 0.93, 0.5, 0.082)
  box(u, c, 0, 0, 0.1, 0.775, 0.87, 0.4, 0.056)
  for (const side of [-1, 1]) {
    if (pack) cyl(u, pack > 3 ? lit(c) : steel, side * 0.375, 0, 0.15, 0.14, 0.76 + pack * 0.036, 10)
    for (const y of [-0.31, 0.31]) box(u, pack ? ink : 0x91441e, 0, y, 0.278, 0.85, 0.076, 0.097)
    if (pack >= 3) cyl(u, ink, side * 0.381, -0.45, 0.14, 0.165, 0.22)
    if (pack >= 4) box(u, lit(c), side * 0.468, 0, 0.23, 0.044, 0.57, 0.059)
  }
  if (pack >= 5) hoop(u, lit(c), 0, 0.23, 0, 0.61, 0.031)
  if (pack >= 6) for (let j = 0; j < pack - 5; j++) hoop(u, lit(white), 0, -0.21 + j * 0.22, 0, 0.54, 0.028)
  box(u, ink, 0, 0, 0.343, 0.371, 0.76, 0.08, 0.04)
  for (const side of [-1, 1]) box(u, steel, side * 0.172, 0, 0.4, 0.038, 0.72, 0.05)
  bake(u)
  const gauge = box(bag, lit(0xffbf24), 0, 0, 0.404, 0.26, 0.62, 0.03)
  const stick = group(hand, 0, -0.58, -0.15),
    col = hues[tool]
  stick.rotation.x = 0.35
  stick.rotation.z = 1.91
  cyl(stick, tool ? steel : 0x9e5529, 0, -0.28, 0, 0.065, 1.53)
  cyl(stick, ink, 0, 0.08, 0, 0.091, 0.46)
  const end = group(stick, 0, -1, 0)
  if (tool < 3) {
    box(end, ink, 0, -0.217, 0, 0.61, 0.68, 0.12, 0.043)
    box(end, col, 0, -0.22, 0.06, 0.54, 0.59, 0.077, 0.022)
    for (let i of [-1, 1]) box(end, col, i * 0.277, -0.2, -0.077, 0.084, 0.6, 0.164)
    box(end, steel, 0, -0.51, 0, 0.62, 0.14, 0.16)
    if (tool === 2)
      for (let i = -2; i <= 2; i++) cyl(end, lit(yellow), i * 0.115, -0.62, 0, 0.02, 0.25, 5, 0.062)
  } else {
    cyl(end, ink, 0, 0, 0, 0.255, 0.74, 9, 0.155)
    for (let i = 0; i <= tool - 2; i++) cyl(end, lit(col), 0, 0.18 - i * 0.12, 0, 0.237, 0.057)
    cyl(end, steel, 0, -0.44, 0, tool === 3 ? 0.5 : 0.32, 0.33, 9, 0.17)
    ball(end, lit(col), 0, -0.62, 0, tool === 7 ? 0.34 : 0.16)
    if (tool >= 5)
      for (let j = 0; j < tool - 2; j++) {
        let a = (j * 6.28) / (tool - 2)
        cyl(end, col, 0.31 * Math.cos(a), -0.54, 0.31 * Math.sin(a), 0.055, 0.4)
      }
  }
  bake(stick)
  return { bag, stick, gauge }
}
export class Avatar {
  constructor(parent, slot, tag) {
    this.actor = person(parent, slot, tag)
    this.root = this.actor.root
    const canopy = (this.canopy = group(this.root, 0, 2.9, 0))
    for (let side of [-1, 1]) {
      const wing = group(canopy)
      wing.rotation.z = side * 0.18
      for (let j = 0; j < 5; j++)
        box(
          wing,
          j % 2 ? white : 0xff5027,
          side * (j + 0.5) * 0.54,
          -j * j * 0.032,
          0,
          0.58,
          0.28,
          2.07 - 0.16 * j,
          0.12,
        )
      for (let z of [-0.46, 0.46]) beam(wing, ink, [side * 0.55, -1.75, z], [side * 2.11, -0.34, z], 0.032)
    }
    bake(canopy)
    this.ret = group(parent)
    hoop(this.ret, lit(cyan), 0, 0, 0, 1.34, 0.08)
    hoop(this.ret, lit(white), 0, 0, 0, 1.03, 0.034)
    for (let j = 0; j < 4; j++) {
      const h = group(this.ret)
      h.rotation.y = (j * Math.PI) / 2
      box(h, lit(white), 0, 0, 1.35, 0.16, 0.055, 0.68)
    }
    bake(this.ret, false)
  }
  draw(t, p, s, floors) {
    if (this.key !== s.tool + ':' + s.pack) {
      this.key = s.tool + ':' + s.pack
      remove(this.kit?.bag)
      remove(this.kit?.stick)
      this.kit = gear(this.actor.body, this.actor.limbs[3], s.tool, s.pack)
    }
    this.actor.animate(t, p.walking, false)
    this.root.position.set(p.x, p.y, p.z)
    this.root.rotation.y = p.face
    this.actor.body.rotation.x = diving(p) && p.mode !== 'GLIDING' ? -0.92 : 0
    if (diving(p))
      for (const i of [1, 3])
        this.actor.limbs[i].rotation.z = (i === 1 ? -1 : 1) * (p.mode === 'GLIDING' ? 2.55 : 1.56)
    else this.actor.limbs[3].rotation.x = 0.32 + Math.sin(Math.min(1, p.swing / 0.21) * 3.14) * 1.33
    this.kit.stick.rotation.z = 1.91 - 1.42 * Math.sin(Math.min(1, p.swing / 0.21) * Math.PI)
    this.kit.stick.visible = !diving(p) && !riding(p)
    this.canopy.visible = p.mode === 'GLIDING'
    const f = Math.max(0.012, s.bag / capacity(s))
    this.kit.gauge.scale.y = f
    this.kit.gauge.position.y = -0.31 + 0.31 * f
    this.ret.visible = false
    if (diving(p)) {
      const hit = swept(p, { ...p, y: -0.1 }, floors)
      if (hit) {
        this.ret.position.set(p.x, hit.y + 0.15, p.z)
        this.ret.visible = true
        this.ret.rotation.y = t
      }
    }
  }
  dispose() {
    remove(this.root)
    remove(this.ret)
  }
}
