import { T, ink, lit, group, remove, random, cyl, hoop, box, white, bake } from './art.js'
import { zones, tools, capacity, level, pads } from '../config/gameData.js'
import { tag } from './world.js'
export const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z)
export class Field {
  constructor(parent, dim, meteor) {
    this.root = group(parent)
    this.nodes = []
    this.groups = []
    this.delay = 0
    const rng = random(826),
      base = group(this.root)
    this.rays = []
    for (let k = 0; k < 3; k++) this.rays.push(cyl(this.root, lit(0xffc530), 0, 0, 0, 0.04, 1, 6))
    const geometries = [
      new T.BoxGeometry(0.593, 0.593, 0.593),
      new T.OctahedronGeometry(0.47),
      new T.CylinderGeometry(0.36, 0.048, 1.17, 5),
      new T.OctahedronGeometry(0.59),
    ]
    for (let k = 0; k < 4; k++) {
      const m = new T.InstancedMesh(
        geometries[k],
        new T.MeshStandardMaterial({
          color: zones[k][3],
          emissive: zones[k][3],
          emissiveIntensity: 0.34,
          flatShading: true,
        }),
        220,
      )
      const core = new T.InstancedMesh(
        geometries[k],
        new T.MeshBasicMaterial({ color: [0xffe456, 0xc4ffff, 0xffb6ff, 0xfffee5][k] }),
        220,
      )
      for (let o of [m, core]) {
        this.root.add(o)
        o.frustumCulled = false
        o.instanceMatrix.setUsage(T.DynamicDrawUsage)
      }
      m.castShadow = true
      this.groups.push([m, core])
    }
    const patch = (k, x, y, z, n, r, bonus = 1) => {
      cyl(base, 0x203551, x, y + 0.055, z, r, 0.13, 28)
      hoop(base, lit(zones[k][3]), x, y + 0.116, z, r, 0.087)
      for (let j = 0; j < n; j++) {
        const a = j * 2.4,
          dr = Math.sqrt(j / n) * (r - 0.41)
        this.nodes.push({
          k,
          x: x + Math.sin(a) * dr,
          z: z + Math.cos(a) * dr,
          y,
          bonus,
          until: 0,
          phase: rng() * 6.283,
        })
      }
    }
    for (const [x, z] of pads) patch(0, x - 5.81, 0, z + 6.71, 27, 3.21)
    for (let k = 1; k < 4; k++) {
      const a = k * 2.094,
        x = Math.sin(a) * 8,
        z = -20 - Math.cos(a) * 8
      patch(k, x, 0, z, 64, 4.45)
      tag(this.root, zones[k][0].toUpperCase() + '  •  T' + zones[k][1], x, 2.7, z, 5.3)
    }
    patch(2, meteor.x, meteor.y, meteor.z - 3, 23, 3.33, 6)
    this.obj = new T.Object3D()
  }
  near(p, t, r, rank) {
    let node,
      best = r
    for (const n of this.nodes) {
      if (n.until > t || (zones[n.k][1] > rank && n.bonus === 1)) continue
      const dist = distance(p, n)
      if (dist < best) {
        best = dist
        node = n
      }
    }
    return node
  }
  collect(s, p, t, dt, held, fx, audio) {
    const tool = tools[s.tool],
      a = this.near(p, t, tool.radius, level(s))
    this.delay -= dt
    for (let m of this.rays) m.visible = false
    if (p.mode !== 'GROUNDED' || !held || !a || s.bag >= capacity(s)) return a
    if (s.tool >= 3) {
      const start = new T.Vector3(p.x + 0.6 * Math.cos(p.face), p.y + 1, p.z - 0.6 * Math.sin(p.face))
      this.rays.slice(0, s.tool < 5 ? 1 : 3).forEach((m, j) => {
        m.visible = true
        m.material = lit([0x65ffff, 0xff3541, 0x49faff, 0xff5eff, 0xffb300][s.tool - 3])
        const delta = new T.Vector3(a.x + 0.25 * Math.sin(j * 2 + t * 9), a.y + 0.56, a.z).sub(start)
        m.position.copy(start).addScaledVector(delta, 0.5)
        m.scale.y = delta.length()
        m.scale.x = m.scale.z = s.tool === 6 ? 2.62 : 1
        m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), delta.normalize())
      })
    }
    if (this.delay > 0) return a
    this.delay = tool.delay
    p.swing = 0.21
    let hits = s.tool === 2 ? 3 : s.tool === 7 ? 6 : 1
    while (hits-- && s.bag < capacity(s)) {
      const n = this.near(p, t, tool.radius, level(s))
      if (!n) break
      n.until = t + 3
      s.bag = Math.min(
        capacity(s),
        s.bag + Math.ceil(tool.power * zones[n.k][2] * n.bonus * (1 + 0.25 * s.levels[2])),
      )
      for (let j = 0; j < 4; j++)
        fx.add(
          'spark',
          n.x,
          n.y + 0.6,
          n.z,
          Math.random() - 0.5,
          3 + Math.random() * 2,
          Math.random() - 0.5,
          0.45,
          0.15,
          zones[n.k][3],
          new T.Vector3(p.x, p.y + 1, p.z),
        )
    }
    audio.tone(345 + (405 * s.bag) / capacity(s), 0.15, 0, 0.24, 'triangle', 180)
    audio.tone(607 + (505 * s.bag) / capacity(s), 0.15, 0.052, 0.122)
    return a
  }
  draw(t, fx, s) {
    for (let pair of this.groups) for (let m of pair) m.count = 0
    const o = this.obj
    for (let a of this.nodes) {
      if (t < a.until) continue
      const [m, core] = this.groups[a.k],
        q = Math.sin(t * 2 + a.phase),
        scale = Math.min(1, (t - a.until) * 4 + 0.2)
      o.position.set(a.x, a.y + 0.67 + 0.1 * q, a.z)
      o.rotation.set(0.16 * q, a.phase + t * (a.k ? 0.89 : 0.28), a.k ? 0.27 * q : 0.12)
      o.scale.set(scale, (a.k === 1 ? 1.5 : a.k === 2 ? 1 + 0.24 * q : 1) * scale, scale)
      o.updateMatrix()
      m.setMatrixAt(m.count++, o.matrix)
      o.scale.multiplyScalar(0.62)
      o.scale.z *= 1.66
      o.updateMatrix()
      core.setMatrixAt(core.count++, o.matrix)
      if (a.k === 1 && Math.random() < 0.005)
        fx.add('smoke', a.x, a.y + 0.6, a.z, 0, 0.89, 0, 0.6, 0.18, 0xcfffff)
    }
    this.groups.forEach(([m, c], i) => {
      m.instanceMatrix.needsUpdate = c.instanceMatrix.needsUpdate = true
      m.material.emissiveIntensity =
        (i === 2 ? 0.42 + 0.17 * Math.sin(t * 4) : 0.26) + (level(s) >= zones[i][1] ? 0.06 : 0)
    })
  }
}
