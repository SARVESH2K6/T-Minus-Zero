import { T, group, white, ink, yellow, cyan, lit, box, ball, beam, cyl, hoop, bake, remove } from './art.js'
import { bots, botSlots, capsules, capacity, fuelCap, level, pads, zones } from '../config/gameData.js'
import { distance } from './harvest.js'
export const strength = (id) => bots[id % 9].rate * (id >= 9 ? 2.5 : 1)
export function equip(s) {
  s.equipped = s.inventory
    .map((_, i) => i)
    .sort((a, b) => strength(s.inventory[b]) - strength(s.inventory[a]))
    .slice(0, botSlots(s))
}
export function hatch(s, k, rng = Math.random) {
  if (!capsules[k] || s.gems < capsules[k][1]) return null
  s.gems -= capsules[k][1]
  const v = rng(),
    id = 3 * k + (v < 0.62 ? 0 : v < 0.91 ? 1 : 2)
  s.inventory.push(id)
  equip(s)
  return id
}
export function fuse(s, id) {
  if (id >= 9 || s.inventory.filter((n) => n === id).length < 3) return false
  for (let i = 0; i < 3; i++) s.inventory.splice(s.inventory.indexOf(id), 1)
  s.inventory.push(id + 9)
  equip(s)
  return true
}
function drone(parent, id) {
  const g = group(parent),
    body = group(g),
    c = bots[id % 9].color
  box(body, c, 0, 0, 0, 0.79, 0.62, 0.66, 0.128)
  box(body, ink, 0, 0.032, -0.29, 0.68, 0.42, 0.21, 0.09)
  for (let side of [-1, 1]) {
    box(body, lit(cyan), side * 0.149, 0.043, -0.41, 0.091, 0.211, 0.042, 0.015)
    const wing = group(body, side * 0.48, 0.03, 0)
    box(wing, id >= 9 ? yellow : white, 0, 0, 0, 0.213, 0.38, 0.39, 0.059)
    cyl(wing, lit(c), 0, -0.31, 0, 0.036, 0.31, 8, 0.093)
    if (id % 9 > 2) box(wing, c, side * 0.28, 0.06, 0, 0.55, 0.1, 0.42).rotation.z = side * 0.38
    if (id % 9 > 5) box(wing, lit(yellow), side * 0.28, 0.24, 0, 0.65, 0.042, 0.31).rotation.z = side * 0.62
  }
  cyl(body, ink, 0, 0.4, 0, 0.028, 0.32)
  ball(body, lit(c), 0, 0.6, 0, 0.091)
  if (id % 9 === 8 || id >= 9) hoop(body, lit(yellow), 0, 0.65, 0, 0.57, 0.046)
  bake(body)
  const ray = cyl(parent, lit(c), 0, 0, 0, 0.033, 1)
  ray.visible = false
  return { id, g, ray, mode: 'FOLLOW', timer: 0, n: null, cargo: 0 }
}
export class Swarm {
  constructor(parent) {
    this.parent = parent
    this.drones = []
  }
  clear() {
    for (let a of this.drones) {
      remove(a.g)
      remove(a.ray)
    }
    this.drones = []
    this.key = ''
  }
  sync(ids, p) {
    if (this.key === ids.join(':')) return
    this.clear()
    this.key = ids.join(':')
    this.drones = ids.map((id) => drone(this.parent, id))
    for (const b of this.drones) b.g.position.set(p.x, p.y + 1, p.z)
  }
  tick(s, p, t, dt, field, fx) {
    this.sync(
      s.equipped.map((i) => s.inventory[i]),
      p,
    )
    const rate = 1 + 0.3 * s.levels[3],
      feed = s.perks.includes(4),
      [x, z] = pads[p.slot]
    this.drones.forEach((b, i) => {
      const a = t * 0.91 + i * 2.4,
        d = b.g.position
      const target = new T.Vector3(
        p.x + Math.cos(a) * 2.1,
        p.y + 2.05 + Math.sin(a * 4) * 0.25,
        p.z + Math.sin(a) * 2.1,
      )
      b.ray.visible = false
      if (p.mode !== 'GROUNDED') {
        b.mode = 'FOLLOW'
        if (d.distanceTo(target) > 9) d.copy(target)
      } else if (b.cargo) b.mode = 'RETURN'
      if (
        b.mode === 'FOLLOW' &&
        p.mode === 'GROUNDED' &&
        (s.bag < capacity(s) || (feed && s.tank < fuelCap(s)))
      ) {
        const n = field.near(p, t, 12, level(s))
        if (n) {
          b.n = n
          b.mode = 'SEEK'
          b.timer = 0
        }
      }
      if (b.mode === 'SEEK' || b.mode === 'MINE') {
        const n = b.n
        target.set(n.x, n.y + 1.97, n.z)
        if (n.until > t || distance(p, n) > 16) b.mode = 'FOLLOW'
        else if (d.distanceTo(target) < 0.29) {
          b.mode = 'MINE'
          b.timer += dt * rate
          b.ray.visible = true
          b.ray.position.set(n.x, n.y + 1.21, n.z)
          b.ray.scale.y = 1.38
          if (b.timer > 0.48) {
            n.until = t + 3
            b.cargo = strength(b.id) * rate * zones[n.k][2] * n.bonus
            b.mode = 'RETURN'
            b.timer = 0
          }
        }
      } else if (b.mode === 'RETURN') {
        const direct = feed && s.tank < fuelCap(s) && p.ground === -1
        target.set(direct ? x : p.x, direct ? 1.66 : p.y + 1, direct ? z : p.z)
        if (d.distanceTo(target) < 0.57) {
          if (direct) s.tank = Math.min(fuelCap(s), s.tank + b.cargo)
          else s.bag = Math.min(capacity(s), s.bag + b.cargo)
          fx.burst(...target.toArray(), 4)
          b.cargo = 0
          b.mode = 'FOLLOW'
        }
      }
      d.lerp(target, 1 - Math.exp(-dt * rate * 10))
      b.g.rotation.y = p.face + Math.sin(a) * 0.47
    })
  }
  pose() {
    return this.drones.map((b) => [b.id, ...b.g.position.toArray(), b.ray.visible])
  }
  remote(poses, p, dt) {
    this.sync(
      poses.map((v) => v[0]),
      p,
    )
    poses.forEach((v, i) => {
      const b = this.drones[i]
      b.g.position.lerp(new T.Vector3(v[1], v[2], v[3]), 1 - Math.exp(-dt * 16))
      b.ray.position.copy(b.g.position)
      b.ray.position.y -= 0.75
      b.ray.visible = v[4]
    })
  }
}
