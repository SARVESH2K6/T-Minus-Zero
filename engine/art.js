import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
export { T }
export const ink = 0x20314b,
  white = 0xf6fcff,
  steel = 0x99afc3,
  red = 0xf74932,
  blue = 0x118bdf,
  yellow = 0xffb421,
  cyan = 0x32efff
const geos = new Map(),
  mats = new Map()
function shared(pool, key, fn) {
  if (!pool.has(key)) {
    const v = fn()
    v.userData.shared = true
    pool.set(key, v)
  }
  return pool.get(key)
}
export function mat(c, glow = false) {
  if (c?.isMaterial) return c
  return shared(mats, c + ':' + glow, () =>
    glow
      ? new T.MeshBasicMaterial({ color: c })
      : new T.MeshStandardMaterial({ color: c, roughness: 0.78, flatShading: true }),
  )
}
export const lit = (c) => mat(c, true)
export function group(parent, x = 0, y = 0, z = 0) {
  let g = new T.Group()
  parent.add(g)
  g.position.set(x, y, z)
  return g
}
export function mesh(p, geo, c, x, y, z) {
  const m = new T.Mesh(geo, mat(c))
  m.position.set(x, y, z)
  m.castShadow = m.receiveShadow = !m.material.isMeshBasicMaterial
  p.add(m)
  return m
}
export function box(p, c, x, y, z, w, h, d, r = 0) {
  const g = shared(geos, [w, h, d, r].join(), () =>
    r ? new RoundedBoxGeometry(w, h, d, 1, r) : new T.BoxGeometry(w, h, d),
  )
  return mesh(p, g, c, x, y, z)
}
export function cyl(p, c, x, y, z, r, h, n = 12, top = r) {
  return mesh(
    p,
    shared(geos, 'c' + [r, h, n, top], () => new T.CylinderGeometry(top, r, h, n)),
    c,
    x,
    y,
    z,
  )
}
export function ball(p, c, x, y, z, r, sy = 1, sz = 1, level = 0) {
  const m = mesh(
    p,
    shared(geos, 's' + level, () => new T.IcosahedronGeometry(1, level)),
    c,
    x,
    y,
    z,
  )
  m.scale.set(r, r * sy, r * sz)
  return m
}
export function beam(p, c, a, b, r, n = 8) {
  let start = new T.Vector3(...a),
    end = new T.Vector3(...b),
    v = end.clone().sub(start),
    mid = start.lerp(end, 0.5)
  const m = cyl(p, c, ...mid.toArray(), r, v.length(), n)
  m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize())
  return m
}
export function hoop(p, c, x, y, z, r, t, flat = true) {
  const m = mesh(
    p,
    shared(geos, 't' + [r, t], () => new T.TorusGeometry(r, t, 6, 64)),
    c,
    x,
    y,
    z,
  )
  if (flat) m.rotation.x = -Math.PI / 2
  return m
}
export function canvas(w, h, draw) {
  let a = document.createElement('canvas')
  a.width = w
  a.height = h
  draw(a.getContext('2d'), w, h)
  let t = new T.CanvasTexture(a)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 4
  return t
}
export function panel(p, tex, x, y, z, w, h) {
  let m = mesh(
    p,
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, side: T.DoubleSide }),
    x,
    y,
    z,
  )
  return m
}
export function sign(p, text, x, y, z, w, h, color = '#fff', bg = null) {
  return panel(
    p,
    canvas(768, 160, (a, W, H) => {
      if (bg) {
        a.fillStyle = bg
        a.fillRect(0, 0, W, H)
      }
      a.textAlign = 'center'
      a.textBaseline = 'middle'
      a.fillStyle = color
      a.font = '1000 116px "Arial Black",Arial'
      a.fillText(text, W / 2, H * 0.55, W - 36)
    }),
    x,
    y,
    z,
    w,
    h,
  )
}
export function sprite(p, tex, x, y, z, w, h) {
  const m = new T.Sprite(new T.SpriteMaterial({ map: tex, depthWrite: false }))
  p.add(m)
  m.scale.set(w, h, 1)
  m.position.set(x, y, z)
  return m
}
let haloTex
export function halo(p, c, x, y, z, size, opacity = 0.5, ground = false) {
  if (!haloTex) {
    haloTex = canvas(128, 128, (a) => {
      const gr = a.createRadialGradient(64, 64, 0, 64, 64, 64)
      gr.addColorStop(0, 'white')
      gr.addColorStop(1, '#ffffff00')
      a.fillStyle = gr
      a.fillRect(0, 0, 128, 128)
    })
    haloTex.userData.shared = true
  }
  const m = ground ? panel(p, haloTex, x, y, z, size, size) : sprite(p, haloTex, x, y, z, size, size)
  if (ground) m.rotation.x = -Math.PI / 2
  m.material.color.set(c)
  m.material.opacity = opacity
  return m
}
// Batch static geometry into a single vertex-colored buffer per lighting mode.
const batchMat = [
  new T.MeshStandardMaterial({ vertexColors: true, flatShading: true }),
  new T.MeshBasicMaterial({ vertexColors: true }),
]
batchMat.forEach((m) => (m.userData.shared = true))
export function bake(p, shadow = true) {
  p.updateWorldMatrix(true, true)
  const inv = p.matrixWorld.clone().invert(),
    sets = [[], []]
  p.traverse((m) => {
    if (!m.isMesh || m.material.map || m.material.transparent || m.material.vertexColors) return
    const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()
    g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv, m.matrixWorld))
    g.deleteAttribute('uv')
    const c = m.material.color,
      arr = new Float32Array(g.attributes.position.count * 3)
    for (let j = 0; j < arr.length; j += 3) c.toArray(arr, j)
    g.setAttribute('color', new T.BufferAttribute(arr, 3))
    sets[+!!m.material.isMeshBasicMaterial].push([m, g])
  })
  sets.forEach((list, i) => {
    if (!list.length) return
    const geom = mergeGeometries(list.map((v) => v[1]))
    list.forEach(([m, g]) => {
      m.removeFromParent()
      g.dispose()
    })
    const b = mesh(p, geom, batchMat[i], 0, 0, 0)
    b.castShadow = shadow && !i
    b.receiveShadow = !i
  })
  return p
}
export function remove(p) {
  if (!p) return
  p.removeFromParent()
  p.traverse((m) => {
    if (m.isInstancedMesh) m.dispose()
    if (m.geometry && !m.isSprite && !m.geometry.userData.shared) m.geometry.dispose()
    if (m.material && !m.material.userData.shared) {
      if (m.material.map && !m.material.map.userData.shared) m.material.map.dispose()
      m.material.dispose()
    }
  })
}
export function random(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}
