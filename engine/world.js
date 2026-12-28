import {
  T,
  group,
  box,
  cyl,
  ball,
  hoop,
  beam,
  white,
  cyan,
  ink,
  steel,
  yellow,
  blue,
  red,
  halo,
  lit,
  remove,
  bake,
  random,
  sign,
  sprite,
  canvas,
} from './art.js'
import { pads, shops, dims, stacks, M } from '../config/gameData.js'
import { chestTime } from './progress.js'
export function tag(g, text, x, y, z, w, color = '#fff', bg = '#102045e8') {
  const tex = canvas(768, 164, (a, W, H) => {
    a.beginPath()
    a.roundRect(4, 4, W - 8, H - 8, 52)
    a.fillStyle = bg
    a.fill()
    a.strokeStyle = '#ffffffbb'
    a.lineWidth = 6
    a.stroke()
    a.font = '1000 84px "Arial Black", Arial'
    a.textBaseline = 'middle'
    a.textAlign = 'center'
    a.fillStyle = color
    a.fillText(text, W / 2, H * 0.52, W - 64)
  })
  return sprite(g, tex, x, y, z, w, w * 0.213)
}
function plateau(g, d, r, top = d.top) {
  cyl(g, top, 0, -0.43, 0, r, 0.86, 36)
  cyl(g, d.edge, 0, -1.02, 0, r * 0.96, 0.38, 36, r)
  cyl(g, d.stone, 0, -1.12 - r * 0.15, 0, r * 0.73, 0.3 * r, 14, r * 0.98)
  cyl(g, d.stone, 0, -1.09 - r * 0.42, 0, r * 0.13, r * 0.24, 11, r * 0.756)
  for (let k = 0; k < 16; k++) {
    const a = k * 2.4,
      sz = r * (0.085 + 0.035 * (k % 4))
    const x = Math.sin(a) * r * 0.77,
      z = Math.cos(a) * r * 0.77
    ball(g, d.stone, x, -r * 0.168 - 1, z, sz, 1.4, 1)
    if (k % 4 === 0) cyl(g, d.edge, x, -r * 0.39 - 1, z, 0.035, sz * 3, 6, sz * 0.6)
  }
}
function tree(g, x, z, h, d) {
  const a = group(g, x, 0, z)
  a.scale.setScalar(h)
  cyl(a, d === 0 ? 0x944c31 : ink, 0, 0.24, 0, 0.082, 0.53, 7, 0.06)
  if (!d) {
    for (let j = 0; j < 3; j++)
      cyl(a, [0x14975d, 0x45bc45, 0x82d83f][j], 0, 0.47 + j * 0.205, 0, 0.362 - j * 0.062, 0.56, 8, 0.018)
  } else
    for (let j = -1; j < 2; j++)
      cyl(
        a,
        j === 0 ? lit(dims[d].trim) : dims[d].edge,
        j * 0.18,
        0.64,
        0,
        0.149,
        j === 0 ? 0.95 : 0.69,
        5,
        0.02,
      ).rotation.z = -j * 0.28
}
function pad(g, i, dim) {
  const [x, z] = pads[i],
    u = group(g, x, 0, z)
  cyl(u, ink, 0, 0.045, 0, 4.86, 0.125, 36)
  cyl(u, 0x899ebc, 0, 0.127, 0, 4.59, 0.08, 36)
  cyl(u, ink, 0, 0.183, 0, 3.85, 0.084, 36)
  cyl(u, 0x415676, 0, 0.23, 0, 3.47, 0.05, 36)
  hoop(u, lit(0x38ff89), 0, 0.185, 0, 4.255, 0.19)
  hoop(u, white, 0, 0.26, 0, 3.1, 0.04)
  for (let j = 0; j < 24; j++) {
    const k = group(u)
    k.rotation.y = (j * Math.PI) / 12
    box(k, j % 3 ? yellow : white, 0, 0.267, 3.59, 0.49, 0.02, 0.235).rotation.y = 0.31
    if (!(j % 3)) {
      box(k, ink, 0, 0.336, 4.56, 0.51, 0.45, 0.36, 0.07)
      box(k, lit(cyan), 0, 0.57, 4.56, 0.41, 0.055, 0.25)
    }
  }
  const n = sign(u, '0' + (i + 1), -2, 0.27, 1.12, 1.6, 1.16)
  n.rotation.x = -Math.PI / 2
  const a = group(u, 0, 0, 3.47)
  cyl(a, ink, 0, 0.319, 0, 1.26, 0.194, 20)
  cyl(a, white, 0, 0.443, 0, 1.11, 0.094, 20)
  cyl(a, red, 0, 0.561, 0, 1.01, 0.175, 20, 0.91)
  hoop(a, lit(0xff795e), 0, 0.625, 0, 0.93, 0.054)
  sign(a, 'LAUNCH', 0, 0.66, 0, 1.47, 0.54).rotation.x = -Math.PI / 2
  const mast = group(u, 2.45, 0, -1.76)
  for (let k = 0; k < 5; k++) {
    for (let s of [-1, 1]) {
      box(mast, k % 2 ? white : red, s * 0.48, k * 1.36 + 0.68, 0, 0.145, 1.37, 0.19)
      beam(mast, red, [s * 0.48, k * 1.36, 0], [-s * 0.48, k * 1.36 + 1.36, 0], 0.067)
    }
    box(mast, ink, 0, k * 1.36, 0, 1.19, 0.132, 0.72)
  }
  box(mast, ink, 0, 6.7, 0, 1.72, 1.53, 0.4, 0.11)
  box(mast, dim.trim, 0, 6.7, 0.204, 1.51, 1.31, 0.08)
  sprite(
    mast,
    canvas(192, 192, (a, w, h) => {
      a.fillStyle = '#fff'
      a.font = '1000 126px Arial'
      a.textAlign = 'center'
      a.fillText('0' + (i + 1), w / 2, 141)
    }),
    0,
    6.7,
    0.46,
    1.44,
    1.35,
  )
  cyl(mast, steel, 0, 7.8, 0, 0.056, 0.86)
  ball(mast, lit(red), 0, 8.3, 0, 0.132)
  halo(mast, red, 0, 8.3, 0, 1.2)
  for (let y of [2.8, 5.1]) box(mast, steel, -0.97, y, 0, 2, 0.139, 0.31)
}
function kiosk(g, x, z, key, title) {
  const u = group(g, x, 0, z),
    col = { B: 0xff7720, F: 0x8d49ff, T: 0x00c6e9, R: 0xf6b018 }[key]
  u.rotation.y = -Math.sign(x) * 0.31
  for (let i = 0; i < 3; i++) cyl(u, i === 1 ? col : ink, 0, 0.12 + i * 0.17, 0, 3.15 - i * 0.1, 0.19, 16)
  cyl(u, white, 0, 1.89, 0, 2.6, 3.1, 16)
  cyl(u, 0x284776, 0, 2.13, 0, 2.66, 1.81, 16)
  cyl(u, ink, 0, 3.71, 0, 3.21, 0.48, 16)
  cyl(u, col, 0, 4, 0, 3.38, 0.41, 16, 2.95)
  hoop(u, lit(white), 0, 3.77, 0, 3.25, 0.045)
  for (let side of [-1, 1]) {
    box(u, col, side * 1.58, 1.9, 1.98, 0.34, 3.35, 0.43, 0.065)
    box(u, lit(white), side * 1.58, 2, 2.205, 0.096, 2.58, 0.052)
  }
  box(u, ink, 0, 1.18, 2.72, 3.87, 0.9, 1, 0.13)
  box(u, col, 0, 1.68, 2.72, 4.04, 0.22, 1.12, 0.064)
  sign(u, title.toUpperCase(), 0, 3.74, 3.46, 4.36, 1.02, '#fff', '#112848')
  const sym = group(u, 0, 5.54, 0)
  if (key === 'F') {
    box(sym, col, 0, 0, 0, 2.36, 1.67, 1.44, 0.32)
    box(sym, ink, 0, 0, 0.65, 2.05, 1.18, 0.4, 0.19)
    for (let side of [-1, 1]) {
      box(sym, lit(cyan), side * 0.405, 0, 0.86, 0.28, 0.54, 0.14, 0.066)
      box(sym, white, side * 1.35, 0, 0, 0.47, 1.04, 0.72, 0.15)
    }
    cyl(sym, ink, 0, 1.05, 0, 0.07, 0.61)
    ball(sym, yellow, 0, 1.42, 0, 0.22)
  } else if (key === 'B') {
    box(sym, yellow, 0, 0.01, 0, 1.99, 1.69, 1.3, 0.17)
    box(sym, col, 0, 0.01, 0.68, 1.65, 1.29, 0.4, 0.11)
    for (let side of [-1, 1]) box(sym, ink, side * 0.52, 0.01, 0.86, 0.167, 1.5, 0.12)
    box(sym, ink, 0, 0.1, 0.9, 1, 0.68, 0.12)
    sign(sym, 'UP', 0, 0.11, 0.978, 0.91, 0.51)
  } else {
    hoop(sym, lit(col), 0, 0, 0, 1.27, 0.196, false)
    ball(sym, white, 0, 0, 0, 0.6)
  }
}
function central(g, dim, d) {
  const area = group(g, 0, 0, -20)
  plateau(area, d, 38)
  cyl(area, d.top, 0, -0.015, 0, 38, 0.03, 64)
  cyl(area, dim ? d.top : 0xd7e7e9, 0, 0.015, 0, 24, 0.04, 64)
  hoop(area, d.trim, 0, 0.045, 0, 23.95, 0.125)
  hoop(area, white, 0, 0.049, 0, 14.1, 0.071)
  if (dim)
    for (let k = -11; k <= 11; k++) {
      const span = 2 * Math.sqrt(576 - (k * 2) ** 2)
      box(area, d.edge, k * 2, 0.043, 0, 0.029, 0.013, span)
      box(area, d.edge, 0, 0.044, k * 2, span, 0.01, 0.029)
    }
  for (let j = 0; j < 4; j++) {
    const path = group(area)
    path.rotation.y = j * 1.57
    box(path, dim ? 0x24315d : 0xadbfce, 0, 0.049, 20, 5.95, 0.025, 14)
    for (let side of [-1, 1]) {
      box(path, white, 2.88 * side, 0.064, 20, 0.14, 0.015, 14)
      for (let k = 0; k < 7; k++)
        box(path, dim ? d.trim : white, 2.46 * side, 0.067, 14 + 2 * k, 0.12, 0.012, 0.84)
      for (let k = 0; k < 3; k++)
        box(path, lit(0x29cf9d), side * 0.44, 0.069, 26 + k * 1.07, 0.98, 0.011, 0.23).rotation.y =
          -side * 0.42
    }
    pad(g, j, d)
  }
  for (const a of shops) kiosk(g, ...a)
  const rng = random(251)
  for (let k = 0; k < 60; k++) {
    const a = k * 2.4,
      r = 30 + rng() * 6,
      x = Math.sin(a) * r,
      z = Math.cos(a) * r
    if (Math.abs(x) < 8 && z > 24) continue
    if (k % 2 === 0) tree(area, x, z, 2.41 + rng() * 5.9, dim)
    else ball(area, dim ? d.trim : 0x44ad43, x, 0.34, z, 1.62, 0.72, 1, 1)
  }
  for (let k = 0; k < 320; k++) {
    const a = rng() * Math.PI * 2,
      r = 25.2 + rng() * 11.3,
      x = Math.sin(a) * r,
      z = Math.cos(a) * r
    if (Math.abs(x) < 3 || Math.abs(z) < 3) continue
    for (let i = -1; i <= 1; i++)
      cyl(
        area,
        dim ? d.edge : 0x429e3b,
        x + i * 0.082,
        0.138,
        z,
        0.106,
        0.32 + rng() * 0.36,
        4,
        0,
      ).rotation.z = -i * 0.53
    if (k % 4 === 0) ball(area, k % 8 ? white : yellow, x, 0.49, z, 0.149)
  }
  for (let k = 0; k < 48; k++) {
    const u = group(area)
    u.rotation.y = (k * Math.PI) / 24
    box(u, ink, 0, 0.63, 37, 0.26, 1.3, 0.29)
    box(u, yellow, 0, 1.32, 37, 0.29, 0.16, 0.32)
    for (let y of [0.42, 1.02]) box(u, white, 2.414, y, 36.84, 4.86, 0.125, 0.12).rotation.y = 0.065
  }
  bake(g)
}
function treasure(g, color) {
  const a = group(g)
  box(a, 0x91412b, 0, 0.55, 0, 2.21, 1.11, 1.55, 0.13)
  for (let y of [0.12, 1.02]) box(a, color, 0, y, 0, 2.33, 0.18, 1.65, 0.06)
  for (let side of [-1, 1]) box(a, color, side * 0.82, 0.61, 0, 0.21, 1.05, 1.69, 0.032)
  box(a, ink, 0, 0.916, 0.881, 0.52, 0.51, 0.12, 0.05)
  box(a, lit(yellow), 0, 0.92, 0.96, 0.22, 0.27, 0.074)
  bake(a)
  const lid = group(g, 0, 1.13, -0.8)
  box(lid, 0xb86029, 0, 0.27, 0.8, 2.26, 0.65, 1.61, 0.19)
  for (let i of [-1, 1]) box(lid, color, i * 0.82, 0.27, 0.8, 0.24, 0.71, 1.73, 0.13)
  box(lid, color, 0, 0.062, 0.8, 2.33, 0.16, 1.67, 0.04)
  bake(lid)
  for (let j = -1; j <= 1; j++) ball(g, lit(cyan), j * 0.57, 1.21, 0, 0.258, 1.19, 0.8)
  return lid
}
function island(root, a, dim, world) {
  const { i, x, y, z, r } = a,
    d = dims[dim],
    g = group(root, x, y, z),
    u = group(g)
  plateau(u, d, r, [d.top, dim ? d.top : 0xabf1ff, 0x96afce, 0x834caa, d.top, 0xa1adc8, 0xe56c36, d.top][i])
  hoop(u, lit(d.trim), 0, -0.91, 0, r, 0.123)
  const floor = { ...a }
  world.floors.push(floor)
  const beamMat = new T.MeshBasicMaterial({
    color: i === 7 ? yellow : cyan,
    transparent: true,
    opacity: 0.18,
    depthWrite: false,
  })
  cyl(u, beamMat, 0, 12, -3, 0.52, 24, 12, 0.17)
  cyl(u, lit(i === 7 ? yellow : cyan), 0, 9, -3, 0.079, 18)
  const label = tag(g, a.altitude + ' m   •   ' + a.gems + ' GEMS', 0, 7.81, 0, 9.72, '#ffeb65')
  label.material.depthTest = false
  label.renderOrder = 6
  const lid = treasure(g, i === 0 ? 0xffbd48 : i === 1 ? steel : i === 2 ? cyan : yellow)
  const rings = []
  function spring(X, Z, power) {
    const a = group(u, X, 0, Z)
    cyl(a, ink, 0, 0.125, 0, 1.42, 0.25)
    cyl(a, lit(yellow), 0, 0.28, 0, 1.21, 0.132)
    hoop(a, lit(white), 0, 0.35, 0, 0.83, 0.085)
    world.springs.push({ x: x + X, y, z: z + Z, power })
  }
  function platform(X, Z, h, moving = false) {
    const v = group(g, X, h, Z)
    box(v, ink, 0, -0.31, 0, 3.7, 0.57, 3.7, 0.15)
    box(v, moving ? yellow : d.trim, 0, -0.043, 0, 3.82, 0.104, 3.82)
    const f = { x: x + X, z: z + Z, y: y + h, w: 3.82, d: 3.82, i }
    world.floors.push(f)
    if (moving)
      world.moves.push((t) => {
        const prev = f.x
        v.position.x = X + Math.sin(t * 1.58 + h) * 2.06
        f.x = x + v.position.x
        f.dx = f.x - prev
      })
  }
  for (let j = 0; j < 12; j++) {
    const b = j * 2.4
    ball(
      u,
      dim ? d.edge : 0x559355,
      Math.sin(b) * 10.9,
      0.22,
      Math.cos(b) * 10.9,
      0.41 + (j % 3) * 0.23,
      0.83,
      1,
    )
  }
  if (i === 0) {
    for (let j = -1; j <= 1; j++) {
      const X = 6 * j,
        Z = -6 + Math.abs(j) * 2
      cyl(u, d.stone, X, 1.66, Z, 1.9, 3.33, 8, 1.48)
      cyl(u, d.top, X, 3.46, Z, 1.69, 0.31)
      world.floors.push({ x: x + X, y: y + 3.615, z: z + Z, r: 1.69, i })
      spring(X, Z + 2.48, 16.6)
    }
    for (let X of [-8, 8]) tree(u, X, 2, 5.6, dim)
  } else if (i === 1 || i === 4) {
    for (let k = 0; k < 8; k++) {
      let theta = k * 0.69
      platform(Math.cos(theta) * 8, Math.sin(theta) * 8, 0.53 + k * 0.68, i === 1)
      if (i === 1) ball(u, white, Math.cos(theta) * 10, 0, Math.sin(theta) * 10, 3.2, 0.71, 1, 1)
    }
    if (i === 4) {
      spring(-5, 0, 18)
      spring(5, -3, 18)
      for (let k = 0; k < 5; k++) box(u, lit(cyan), 5, 0.12, k * 0.6 + 2, 2.9, 0.16, 0.29).rotation.x = 0.24
      world.boosts.push({ x: x + 5, y, z: z + 3 })
      for (let X of [-8, 8]) {
        cyl(u, ink, X, 4, -6, 2.3, 8, 8)
        for (let h of [2, 5, 8]) cyl(u, lit(d.trim), X, h, -6, 2.39, 0.25, 8)
      }
    }
  } else if (i === 2) {
    for (let j of [-1, 1]) {
      cyl(u, ink, j * 7, 3, -5, 0.26, 6)
      const panel = group(g, j * 7, 6, -5)
      box(panel, 0x175ac5, 0, 0, 0, 7, 3, 0.3)
      for (let k = -3; k <= 3; k++) box(panel, cyan, k, 0, 0.18, 0.057, 3, 0.06)
      for (let k = -1; k <= 1; k++) box(panel, yellow, 0, k, 0.18, 7, 0.042, 0.06)
      bake(panel)
      world.moves.push((t) => (panel.rotation.y = t * 0.6))
      const dish = group(u, j * 7, 2, 4)
      dish.rotation.x = 0.57
      cyl(dish, white, 0, 0, 0, 0.44, 1.5, 17, 2.24)
      cyl(dish, steel, 0, 0, 0, 0.13, 4)
      spring(j * 4, 1, 21)
      hoop(u, lit(cyan), j * 4, 6, 1, 2, 0.16)
    }
  } else if (i === 3) {
    for (let j = 0; j < 8; j++)
      ball(u, d.stone, Math.cos(j * 0.82) * 9, 1.4, Math.sin(j * 0.82) * 9, 1.69, 1.53, 1, 1)
    world.meteor = a
  } else if (i === 5 || i === 6) {
    for (let side of [-1, 1]) {
      ball(
        u,
        new T.MeshBasicMaterial({ color: dim ? d.trim : cyan, opacity: 0.48, transparent: true }),
        side * 6,
        0.25,
        -4,
        3.31,
        0.97,
        1,
        2,
      )
      for (let j = 0; j < 3; j++)
        hoop(u, white, side * 6, 0.25, -4, 3.32, 0.096, false).rotation.y = j * 1.047
      cyl(u, steel, side * 6, 0.15, -4, 3.68, 0.41)
      if (i === 6)
        for (let j = 0; j < 3; j++)
          cyl(u, 0xae4938, side * (8 + j * 0.8), 1.6, j * 2, 1.1, 4 + j * 0.84, 8, 0.88)
      else hoop(u, 0x68738a, side * 7, 0.085, 5, 1.85, 0.168)
    }
    const car = group(u, -5, 0.71, 3)
    box(car, white, 0, 0.42, 0, 2.1, 1.2, 3.23, 0.2)
    box(car, blue, 0, 0.97, 0, 1.95, 0.86, 1.71, 0.15)
    for (let j of [-1, 1]) for (let k of [-1, 1]) cyl(car, ink, j * 1.13, 0, k, 0.72, 0.43).rotation.z = 1.57
    if (i === 6)
      world.moves.push((t, fx) => {
        const a = t * 4
        fx.add(
          'smoke',
          x + 5 + Math.sin(a),
          y + 0.3,
          z + 4 + Math.cos(a),
          Math.cos(a),
          4,
          -Math.sin(a),
          1.47,
          0.32,
          0xf68c4f,
        )
      })
  } else {
    for (let j of [-1, 1]) {
      hoop(u, lit(j === 1 ? cyan : yellow), j * 6, 3, -3, 3, 0.37, false)
      halo(u, j === 1 ? cyan : yellow, j * 6, 3, -3, 8, 0.83)
      tag(g, j === -1 ? 'RANK SHRINE' : dim === 2 ? 'CHAMPION' : 'GATEWAY', j * 6, 7, -3, 5)
      for (let k = 0; k < 3; k++) {
        const x = j * (10 - k * 1.86)
        cyl(u, yellow, x, 4, -7, 0.56, 8, 8)
        cyl(u, white, x, 8, -7, 0.84, 0.5, 8)
      }
    }
    box(u, yellow, 0, 8.5, -7, 22, 1, 3, 0.24)
    cyl(u, yellow, 0, 10, -7, 5, 3, 4, 0)
    if (dim === 2) {
      cyl(u, yellow, 0, 1.84, -5, 0.59, 3.68)
      cyl(u, yellow, 0, 4, -5, 0.63, 2, 14, 2.1)
      for (let j of [-1, 1]) hoop(u, yellow, j * 1.68, 4, -5, 0.94, 0.18, false)
    }
  }
  if (dim === 1)
    for (let j = 0; j < 8; j++) {
      const h = 3 + ((j * 7) % 9)
      box(u, 0x282454, j * 2 - 7, h * 0.5, -9, 1.39, h, 2)
      box(u, lit(j % 2 ? d.trim : cyan), j * 2 - 7, h * 0.5, -7.96, 0.22, h, 0.07)
    }
  if (dim === 2) {
    const b = group(g, 0, 9, -8)
    ball(b, lit(i === 6 ? yellow : 0x03031a), 0, 0, 0, 2.96, 1, 1, 2)
    for (let j = 0; j < 3; j++) hoop(b, lit(j === 1 ? cyan : yellow), 0, 0, 0, 3.18 + j * 0.58, 0.115)
    world.moves.push((t) => (b.rotation.z = 0.31 + Math.sin(t) * 0.3))
  }
  if (i === 0 || i === 3)
    for (let j = 0; j < 3; j++) {
      const X = (j - 1) * 6,
        Z = i === 0 ? (j === 1 ? -6 : -4) : 2.8,
        Y = i === 0 ? 4.78 : 1.35
      const orb = group(g, X, Y, Z)
      ball(orb, lit(0x61ff9c), 0, 0, 0, 0.49, 1, 1, 1)
      hoop(orb, white, 0, 0, 0, 0.72, 0.068, false)
      halo(orb, 0x11ff61, 0, 0, 0, 2)
      world.orbs.push({ id: dim * 24 + i * 3 + j, x: x + X, y: y + Y, z: z + Z, orb })
    }
  bake(u)
  world.moves.push((t, fx, s, player, dt) => {
    lid.rotation.x = T.MathUtils.lerp(lid.rotation.x, chestTime(s, i) ? -1.89 : 0, 1 - Math.exp(-dt * 7))
    const distance = Math.hypot(x - player.x, y - player.y, z - player.z)
    label.visible = distance < 175 && distance > 21 && player.y < a.y + 4
    label.scale.setScalar(1)
    label.scale.x = Math.max(7.5, distance * 0.244)
    label.scale.y = label.scale.x * 0.213
    g.visible = distance < 385 || player.y < y
  })
}
export function loadDimension(scene, last, dim) {
  if (last) remove(last.root)
  const root = group(scene),
    g = group(root),
    d = dims[dim]
  const world = {
    root,
    moves: [],
    springs: [],
    boosts: [],
    orbs: [],
    floors: [{ x: 0, z: -20, y: 0, i: -1, r: 37.86 }],
  }
  central(g, dim, d)
  for (const a of stacks[dim]) island(root, a, dim, world)
  const far = group(root),
    rng = random(808)
  for (let i = 0; i < 26; i++) {
    let a = i * 2.4,
      r = 85 + 50 * rng(),
      h = 4 + rng() * 7
    const u = group(far, Math.sin(a) * r, rng() * 40 - 25, -20 + Math.cos(a) * r)
    plateau(u, d, h)
    tree(u, 0, 0, h * 0.92, dim)
    tree(u, h * 0.52, 0, h * 0.42, dim)
  }
  bake(far, false)
  return world
}
