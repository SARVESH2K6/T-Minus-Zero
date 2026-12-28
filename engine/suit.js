import {
  T,
  ink,
  white,
  steel,
  red,
  cyan,
  group,
  box,
  cyl,
  beam,
  ball,
  bake,
  halo,
  lit,
  canvas,
  sprite,
  remove,
} from './art.js'
export const suits = [0xff721c, 0x00ccff, 0x96ee29, 0xffc320]
export function person(parent, index = 0, name = '') {
  const root = group(parent),
    body = group(root),
    c = suits[index],
    limbs = []
  const shell = index ? c : white
  box(body, ink, 0, 0.91, 0, 0.76, 0.74, 0.49, 0.1)
  box(body, shell, 0, 0.96, 0, 0.81, 0.64, 0.56, 0.105)
  box(body, ink, 0, 0.691, 0, 0.83, 0.132, 0.59, 0.04)
  box(body, c, 0, 1.186, 0, 0.86, 0.144, 0.57, 0.065)
  box(body, ink, 0, 1.32, 0, 0.6, 0.18, 0.49, 0.04)
  // helmet seal, mirrored shield, ear radios
  box(body, ink, 0, 1.681, 0, 1.055, 0.877, 0.904, 0.215)
  box(body, shell, 0, 1.72, 0.015, 1.03, 0.894, 0.91, 0.209)
  box(body, 0x132336, 0, 1.684, -0.279, 0.99, 0.69, 0.466, 0.18)
  box(body, 0x0a416c, 0, 1.74, -0.33, 0.919, 0.524, 0.4, 0.155)
  box(body, lit(0x67edff), -0.134, 1.878, -0.53, 0.427, 0.054, 0.019, 0.009)
  box(body, 0x09182c, 0, 1.604, -0.363, 0.91, 0.3, 0.33, 0.124)
  box(body, c, 0, 1.803, 0.47, 0.32, 0.092, 0.034, 0.015)
  for (let i of [-1, 1]) {
    box(body, ink, i * 0.519, 1.663, 0, 0.166, 0.424, 0.368, 0.075)
    box(body, c, i * 0.564, 1.67, 0, 0.115, 0.342, 0.292, 0.052)
    box(body, white, i * 0.629, 1.672, 0, 0.022, 0.183, 0.134, 0.018)
    box(body, steel, i * 0.35, 0.96, 0.34, 0.168, 0.631, 0.255, 0.081)
    box(body, c, i * 0.35, 0.932, 0.34, 0.18, 0.14, 0.26, 0.028)
  }
  box(body, ink, 0, 0.99, 0.36, 0.62, 0.75, 0.37, 0.071)
  box(body, 0xd3e6f3, 0, 1, 0.423, 0.563, 0.674, 0.298, 0.05)
  box(body, c, 0, 1.19, 0.578, 0.46, 0.148, 0.044, 0.016)
  box(body, ink, 0, 0.958, 0.58, 0.436, 0.198, 0.048, 0.024)
  for (let k = -1; k <= 1; k++) box(body, lit(cyan), k * 0.122, 0.96, 0.61, 0.075, 0.102, 0.015)
  for (let k = 0; k < 2; k++) box(body, ink, 0, 0.795 - k * 0.056, 0.58, 0.283, 0.027, 0.015)
  box(body, ink, 0, 1, -0.298, 0.54, 0.33, 0.086, 0.042)
  box(body, lit(cyan), 0, 1.064, -0.35, 0.38, 0.083, 0.02)
  for (let i of [-1, 1]) box(body, c, i * 0.116, 0.912, -0.35, 0.115, 0.06, 0.02)
  bake(body)
  for (let side of [-1, 1])
    for (let arm of [false, true]) {
      let l = group(body, side * (arm ? 0.549 : 0.214), arm ? 1.186 : 0.65, 0)
      limbs.push(l)
      if (arm) {
        box(l, shell, 0, -0.228, 0, 0.304, 0.6, 0.42, 0.08)
        box(l, c, 0, -0.128, 0, 0.323, 0.17, 0.437, 0.04)
        box(l, ink, 0, -0.5, 0, 0.31, 0.124, 0.427, 0.03)
        box(l, white, 0, -0.648, -0.022, 0.309, 0.236, 0.413, 0.07)
      } else {
        box(l, shell, 0, -0.233, 0, 0.35, 0.518, 0.451, 0.06)
        box(l, c, 0, -0.31, 0, 0.36, 0.103, 0.458, 0.02)
        box(l, ink, 0, -0.53, -0.044, 0.374, 0.248, 0.58, 0.055)
        box(l, steel, 0, -0.48, -0.097, 0.384, 0.129, 0.51, 0.04)
      }
      bake(l)
    }
  const jets = group(body)
  for (let side of [-1, 1]) {
    cyl(jets, ink, side * 0.32, 0.656, 0.42, 0.117, 0.172)
    cyl(jets, lit(cyan), side * 0.32, 0.289, 0.42, 0.016, 0.605, 9, 0.113)
    halo(jets, cyan, side * 0.32, 0.46, 0.42, 0.83)
  }
  const shadow = halo(root, 0x14203b, 0, 0.036, 0, 1.9, 0.54, true)
  if (name)
    sprite(
      root,
      canvas(512, 112, (a, w, h) => {
        a.fillStyle = '#081a38cc'
        a.beginPath()
        a.roundRect(0, 0, w, h, 56)
        a.fill()
        a.fillStyle = 'white'
        a.font = '900 70px Arial'
        a.textAlign = 'center'
        a.fillText(name, 256, 82, 456)
      }),
      0,
      2.52,
      0,
      1.96,
      0.43,
    )
  return {
    root,
    body,
    limbs,
    animate(t, walk, fly = false, wave = false) {
      jets.visible = fly
      shadow.visible = root.position.y < 0.3
      body.position.y = walk ? Math.abs(Math.sin(t * 10)) * 0.061 : 0.012 * Math.sin(t * 3)
      limbs.forEach((l, i) => {
        l.rotation.x = (i === 0 || i === 3 ? 1 : -1) * (walk ? 0.66 * Math.sin(t * 10) : fly ? 0.24 : 0)
        if (i % 2)
          l.rotation.z = (i === 1 ? -1 : 1) * (wave ? 2.25 + Math.sin(t * 12) * 0.43 : fly ? 0.72 : 0.12)
      })
    },
  }
}
