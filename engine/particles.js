import { T, lit } from './art.js'
const CAP = 276,
  orbs = 24
export class Particles {
  constructor(scene) {
    this.m = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), new T.MeshLambertMaterial(), CAP)
    this.b = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial(), CAP)
    this.o = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), lit(0xffffff), orbs)
    for (let m of [this.m, this.b, this.o]) {
      m.count = 0
      m.instanceMatrix.setUsage(T.DynamicDrawUsage)
      m.frustumCulled = false
      scene.add(m)
    }
    this.pool = Array.from({ length: CAP }, () => ({
      v: new T.Vector3(),
      p: new T.Vector3(),
      col: new T.Color(),
      life: 0,
    }))
    this.tmp = new T.Object3D()
    this.color = new T.Color()
    this.cursor = 0
  }
  clear() {
    for (let a of this.pool) a.life = 0
    this.m.count = this.b.count = this.o.count = 0
  }
  add(type, x, y, z, vx, vy, vz, life, size, col, target = null) {
    const a = this.pool[this.cursor++ % CAP]
    a.p.set(x, y, z)
    a.v.set(vx, vy, vz)
    a.col.set(col)
    a.type = type
    a.life = a.total = life
    a.size = size
    a.target = target
  }
  burst(x, y, z, n, dust = false, gold = false) {
    for (let j = 0; j < n; j++) {
      const a = Math.random() * Math.PI * 2,
        r = Math.random() * 5 + 1
      this.add(
        dust ? 'smoke' : 'spark',
        x,
        y,
        z,
        Math.sin(a) * r,
        Math.random() * (dust ? 1.6 : 10),
        Math.cos(a) * r,
        0.55 + Math.random() * 0.73,
        dust ? 0.44 : 0.1 + Math.random() * 0.08,
        dust ? 0xffffff : gold ? 0xffcf26 : [0x37fd9d, 0xff4534, 0x20dfff, 0xffca19, 0xffffff][j % 5],
      )
    }
  }
  bills(x, y, z, target, n = 14) {
    for (let j = 0; j < n; j++)
      this.add(
        'bill',
        x,
        y,
        z,
        (Math.random() - 0.5) * 7,
        4 + Math.random() * 6,
        (Math.random() - 0.5) * 7,
        0.46 + Math.random() * 0.54,
        0.24,
        j % 2 ? 0x0bdd64 : 0x8dfa56,
        target,
      )
  }
  exhaust(x, y, z, r) {
    const a = Math.random() * 6.28
    this.add(
      'flame',
      x,
      y,
      z,
      Math.sin(a) * r,
      -9,
      Math.cos(a) * r,
      0.27,
      r,
      Math.random() < 0.5 ? 0xff630d : 0xffdc40,
    )
    this.add(
      'smoke',
      x,
      Math.max(0.26, y - 0.45),
      z,
      Math.sin(a) * 3.5,
      -1 + Math.random() * 3,
      Math.cos(a) * 3.5,
      0.79,
      r * (0.42 + Math.random() * 0.68),
      0xf6f7fc,
    )
  }
  begin() {
    this.o.count = 0
  }
  orb(x, y, z, color) {
    const m = this.o
    if (m.count >= orbs) return
    const a = this.tmp
    a.position.set(x, y, z)
    a.scale.setScalar(0.155)
    a.updateMatrix()
    m.setMatrixAt(m.count, a.matrix)
    m.setColorAt(m.count++, this.color.set(color))
  }
  update(dt) {
    const a = this.tmp
    this.m.count = this.b.count = 0
    for (let f of this.pool) {
      if (f.life <= 0) continue
      f.life -= dt
      if (f.life <= 0) continue
      const q = f.life / f.total,
        smoke = f.type === 'smoke',
        bill = f.type === 'bill',
        flame = f.type === 'flame'
      if (!smoke && !flame) f.v.y -= dt * 11
      f.p.addScaledVector(f.v, dt)
      if (f.target) f.p.lerp(f.target, Math.min(1, dt * 11 * (1 - q) ** 2))
      f.p.y = Math.max(f.p.y, 0.12)
      a.position.copy(f.p)
      a.rotation.set(q * 8, q * 10, q * 13)
      const r = f.size * (smoke ? Math.sin(q * 3) ** 0.55 * 1.6 : Math.min(q * 4, 1))
      if (bill) a.scale.set(r * 1.8, r, 0.04)
      else if (smoke || flame) a.scale.setScalar(r)
      else a.scale.set(r, r * 1.7, 0.05)
      a.updateMatrix()
      const m = smoke ? this.m : this.b
      m.setMatrixAt(m.count, a.matrix)
      m.setColorAt(m.count++, f.col)
    }
    for (const m of [this.m, this.b, this.o]) {
      m.instanceMatrix.needsUpdate = true
      if (m.instanceColor) m.instanceColor.needsUpdate = true
    }
  }
}
