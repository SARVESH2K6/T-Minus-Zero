import { T, group, remove, lit, hoop, cyan, halo } from './engine/art.js'
import {
  pads,
  dims,
  stacks,
  capacity,
  fuelCap,
  fmt,
  shops,
  level,
  zones,
  M,
  clock,
  rockets,
} from './config/gameData.js'
import { loadDimension, tag } from './engine/world.js'
import { skybox } from './engine/sky.js'
import { pilot, Avatar, walk, jump, diving, riding, enter } from './engine/player.js'
import { Field, distance } from './engine/harvest.js'
import { KEY, load, save, loot, chestTime, discover, rankUp } from './engine/progress.js'
import { board, fly, eject, Ship, transfer, CameraRig, plan } from './engine/rocket.js'
import { Particles } from './engine/particles.js'
import { Swarm } from './engine/fuelbots.js'
import { AudioFX } from './engine/audio.js'
import { HUD } from './ui/hud.js'
import { Room } from './engine/network.js'
const view = document.getElementById('view')
view.addEventListener('webglcontextcreationerror', () => {
  document.body.innerHTML =
    '<h2>T Minus Zero needs WebGL 2</h2>Enable hardware acceleration or try a current desktop browser.'
})
const renderer = new T.WebGLRenderer({ canvas: view, antialias: true, powerPreference: 'high-performance' })
renderer.shadowMap.enabled = true
renderer.shadowMap.type = T.PCFSoftShadowMap
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(59, 1, 0.075, 1950),
  rig = new CameraRig(camera)
const sky = skybox(scene),
  fx = new Particles(scene),
  audio = new AudioFX()
const s = load(),
  keys = new Set(),
  remote = new Map(),
  dir = new T.Vector3(),
  axis = new T.Vector3(0, 1, 0)
let p,
  world,
  field,
  avatar,
  ship,
  swarm,
  ring,
  t = 0,
  last = performance.now(),
  lastSave = 0,
  drag = null,
  held = false,
  stickX = 0,
  stickZ = 0,
  lastBubble = 0,
  raceAt = 0,
  summary = '',
  summaryEnd = 0,
  action = [],
  near,
  command = '',
  activated = ''
let profile = KEY
function saveNow() {
  lastSave = t
  if (!save(s, profile)) hud.notify('Local save unavailable · session only')
}
const net = new Room({
  assign(slot) {
    if (slot)
      try {
        if (localStorage.getItem('tmz-host-' + net.code) === net.leader) profile = KEY + '.pilot' + slot
      } catch {}
    if (p && riding(p)) {
      p.mode = 'GROUNDED'
      p.flight = null
    }
    warp(s.dim, -1)
  },
  notify: (m) => hud.notify(m),
  race(at) {
    if (!board(p, s)) {
      hud.notify('Race starting · fuel above 10% at the plaza')
      return
    }
    p.time = Math.max(0, 3 - (at - Date.now()) / 1000)
    raceAt = at
    event('count', 3)
  },
})
function cancel() {
  keys.clear()
  held = false
  drag = null
  stickX = stickZ = 0
}
const hud = new HUD({
  data: () => ({ s, p }),
  net,
  audio,
  cancel,
  save: saveNow,
  warp,
  rank() {
    if (rankUp(s)) {
      warp(s.dim, -1)
      audio.play('win')
      hud.notify('Rank ' + s.rank + ' · ' + s.rp + ' RP available', 3)
    }
  },
  press() {
    activate(true)
  },
  release() {
    held = false
  },
  shadow(toggle) {
    if (toggle) renderer.shadowMap.enabled = !renderer.shadowMap.enabled
    return renderer.shadowMap.enabled
  },
})
function clearPlayers() {
  avatar?.dispose()
  ship?.dispose()
  swarm?.clear()
  remove(ring)
  for (const r of remote.values()) r.dispose()
  remote.clear()
}
function warp(dim, i) {
  if (!s.unlocked.includes(dim) || (i !== -1 && !s.visited.includes(dim * 8 + i)) || (p && riding(p))) return
  const changed = s.dim !== dim
  if (changed) {
    const { tool, pack, rocket, cash, bag, tank } = s
    s.lockers[s.dim] = { tool, pack, rocket, cash, bag, tank }
    Object.assign(s, s.lockers[dim] || { tool: 0, pack: 0, rocket: 0, cash: 0, bag: 0, tank: 0 })
    delete s.lockers[dim]
    s.dim = dim
  }
  const fresh = !world
  clearPlayers()
  if (changed || fresh) {
    world = loadDimension(scene, world, s.dim)
    field = new Field(world.root, s.dim, world.meteor)
  }
  fx.clear()
  rig.reset()
  cancel()
  summary = ''
  raceAt = 0
  activated = ''
  command = ''
  p = pilot(net.slot)
  p.floor = world.floors.find((a) => a.i === i)
  p.ground = i
  if (i !== -1) {
    const a = stacks[dim][i]
    p.x = a.x
    p.z = a.z + 4.6
    p.y = a.y
    rig.pitch = 0.31
  }
  avatar = new Avatar(scene, net.slot)
  ship = new Ship(scene, net.slot)
  swarm = new Swarm(scene)
  const [x, z] = pads[net.slot]
  ring = group(scene, x, 0, z)
  hoop(ring, lit(0x58ff70), 0, 0.22, 0, 4.09, 0.087)
  halo(ring, 0x39ff83, 0, 0.17, 0, 11, 0.53, true)
  tag(ring, 'YOUR ROCKET', -0.48, rockets[s.rocket].h + 1.15, 0, 3.67, '#81ffb1')
  if (!fresh) {
    audio.rush(0.46, 0.54)
    saveNow()
  }
}
warp(s.dim, -1)
function event(name, value) {
  if (name === 'count') {
    audio.play('count')
    held = false
  }
  if (name === 'lift') {
    audio.play('lift')
    fx.burst(p.x, 0.48, p.z, 48, true)
    saveNow()
  }
  if (name === 'eject') {
    audio.rush(0.42, 0.72)
    fx.burst(p.x, p.y, p.z, 19, true)
    summary = Math.floor(value.meters).toLocaleString('en-US') + ' m   ·   +$' + fmt(value.paid)
    summaryEnd = t + 3.4
    saveNow()
  }
}
function land(a) {
  if (a.i === -1) return
  rig.pitch = 0.315
  const fresh = discover(s, a.i)
  if (fresh) {
    const isle = stacks[s.dim][a.i]
    audio.play(a.i === 7 ? 'win' : 'collect')
    fx.burst(p.x, p.y + 0.5, p.z, 36)
    hud.notify('Discovered · ' + isle.name, 2.4)
    if (a.i === 7 && s.dim === 2) hud.open('V')
    saveNow()
  }
}
const flat = (x, z) => Math.hypot(p.x - x, p.z - z)
function chest() {
  const a = stacks[s.dim][p.ground]
  if (!a || !loot(s, a.i)) return
  audio.play('win')
  fx.burst(a.x, a.y + 1.1, a.z, 46, false, true)
  for (let i = 0; i < 26; i++)
    fx.add(
      'bill',
      a.x,
      a.y + 1,
      a.z,
      Math.random() * 6 - 3,
      6 + Math.random() * 7,
      Math.random() * 6 - 3,
      1.17,
      0.23,
      i % 2 ? cyan : 0x44ff83,
    )
  hud.notify('+' + fmt(a.gems) + ' gems   ·   +$' + fmt(a.cash) + '   ·   ' + a.perk, 3.4)
  saveNow()
}
function setAction(op, key, label, style = '') {
  command = op
  action = [key, label, style]
}
function decide() {
  command = ''
  action = []
  near = null
  if (riding(p)) {
    if (p.mode === 'ROCKET_ASCENT') setAction('jump', 'Space', 'Eject', 'red')
    return
  }
  if (diving(p)) {
    setAction('jump', 'Space', p.mode === 'GLIDING' ? 'Dive' : 'Open glider', 'blue')
    return
  }
  if (p.mode !== 'GROUNDED') return
  if (p.ground >= 0) {
    const a = stacks[s.dim][p.ground],
      left = chestTime(s, a.i)
    if (a.i === 7) {
      if (flat(a.x - 6, a.z - 3) < 3.5) return setAction('R', 'E', 'Rank shrine', 'green')
      if (flat(a.x + 6, a.z - 3) < 3.5)
        return setAction('gate', 'E', s.dim === 2 ? 'Champion' : 'Dimension gate', 'blue')
    }
    if (!left && flat(a.x, a.z) < 7 && p.y < a.y + 3)
      return setAction('loot', 'E', 'Open chest · ' + fmt(a.gems) + ' gems', 'green')
    if (a.i === 3 && field.near(p, t, 5, level(s))) return setAction('scoop', 'Hold E', 'Mine meteors')
    return setAction('T', 'T', a.i === 7 ? 'Travel / gates' : 'Return to launch', 'blue')
  }
  const [x, z] = pads[p.slot],
    d = flat(x, z)
  const shop = shops.find(([a, b]) => flat(a, b) < 4.83)
  if (shop) return setAction(shop[2], 'E', shop[3], 'blue')
  if (d < 4.95 && s.bag > 0.001 && s.tank < fuelCap(s))
    return setAction('transfer', 'Auto', 'Transferring fuel', 'green')
  if (d < 5.8 && s.tank > fuelCap(s) * 0.1) return setAction('launch', 'E', 'Blast off!', 'red')
  if (s.tank >= fuelCap(s) || s.bag >= capacity(s) - 0.001)
    return setAction('home', 'WASD', 'To green ring', 'green')
  near = field.near(p, t, Math.max(4.8, 2.5 + s.tool * 2.8), level(s))
  if (near) return setAction('scoop', 'Hold E', 'Scoop fuel')
  if (s.tank > fuelCap(s) * 0.1 || s.bag > 0) return setAction('home', 'WASD', 'To your rocket', 'green')
  setAction('field', 'WASD', 'Find fuel')
}
function activate(button = false) {
  if (hud.dialog.open) return
  audio.start()
  if (command === 'jump') {
    if (button) space()
    return
  }
  if (command === 'scoop') {
    held = true
    return
  }
  if (command === 'loot') {
    chest()
    return
  }
  if (command === 'gate') {
    if (s.dim === 2) return hud.open('V')
    if (s.unlocked.includes(s.dim + 1)) warp(s.dim + 1, -1)
    else hud.notify('Reach rank ' + dims[s.dim + 1].rank + ' · visit the rank shrine')
    return
  }
  if (command === 'launch') {
    if (board(p, s)) {
      event('count', 3)
      fx.burst(p.x, 0.36, p.z, 12, true)
    }
    return
  }
  if (['B', 'T', 'F', 'R'].includes(command)) return hud.open(command)
  if (button && command === 'home') {
    // Touch shortcut follows the same physical transfer ring.
    const [x, z] = pads[p.slot]
    p.x = x
    p.z = z + 4.5
    audio.rush(0.28)
  }
  if (button && command === 'field') {
    const [x, z] = pads[p.slot]
    p.x = x - 3.1
    p.z = z + 6.8
  }
}
function space() {
  if (hud.dialog.open) return
  if (p.mode === 'ROCKET_ASCENT') {
    eject(p, s, event)
    return
  }
  if (diving(p)) audio.rush(0.42, 0.68)
  if (p.mode === 'GROUNDED') audio.tone(233, 0.16, 0, 0.11, 'sine', 565)
  jump(p)
}
function physics(dt) {
  if (riding(p)) {
    if (raceAt && p.mode === 'BOARDED_COUNTDOWN' && Date.now() >= raceAt) {
      p.time = 3
      raceAt = 0
    }
    fly(p, s, dt, event)
    return
  }
  const horizontal =
    +keys.has('KeyD') - keys.has('KeyA') + keys.has('ArrowRight') - keys.has('ArrowLeft') + stickX
  const vertical = +keys.has('KeyS') - keys.has('KeyW') + keys.has('ArrowDown') - keys.has('ArrowUp') + stickZ
  dir.set(horizontal, 0, vertical).clampLength(0, 1).applyAxisAngle(axis, rig.yaw)
  walk(p, dt, dir, s, world.floors, land)
  if (p.y < -30) {
    warp(s.dim, -1)
    hud.notify('Welcome back to the plaza')
    return
  }
  if (p.mode !== 'GROUNDED') return
  for (const a of world.springs)
    if (Math.abs(p.y - a.y) < 0.3 && flat(a.x, a.z) < 1.27) {
      enter(p, 'AIRBORNE')
      p.vy = a.power
      audio.tone(296, 0.28, 0, 0.22, 'sine', 920)
      return
    }
  for (let a of world.boosts) if (distance(p, a) < 1.85) p.boost = 2.2
  for (let a of world.orbs)
    if (!s.orbs.includes(a.id) && distance(p, a) < 2.09) {
      s.orbs.push(a.id)
      hud.notify(p.ground === 0 ? 'Life orb · +5% speed' : 'Life orb · +10% jump')
      audio.play('collect')
      saveNow()
    }
  const [x, z] = pads[p.slot],
    inRing = p.ground === -1 && flat(x, z) < 4.95
  if (inRing || s.perks.includes(4)) {
    if (transfer(s, dt) > 0) {
      if (t - lastBubble > 0.073) {
        lastBubble = t
        audio.tone(445 + (s.tank / fuelCap(s)) * 380, 0.13, 0, 0.15, 'sine', 990)
        for (let j = 0; j < 3; j++)
          fx.add(
            'spark',
            p.x,
            p.y + 1,
            p.z,
            Math.random() - 0.5,
            4,
            0,
            0.53,
            0.198,
            cyan,
            new T.Vector3(x, 2, z),
          )
      }
      if (s.tank >= fuelCap(s)) {
        audio.play('ready')
        saveNow()
      }
    }
  }
  const onRed = p.ground === -1 && flat(x, z + 3.47) < 1.06
  if (onRed && !activated && s.tank > fuelCap(s) * 0.1 && !s.bag && board(p, s)) event('count', 3)
  activated = onRed
}
function pose(alt) {
  const { x, y, z, slot, mode, walking, face, swing, flight } = p,
    { pack, bag, tool, dim, rocket, tank } = s
  return {
    x,
    y,
    z,
    slot,
    mode,
    walking,
    face,
    swing,
    pack,
    bag,
    tool,
    dim,
    rocket,
    tank,
    alt,
    bots: swarm.pose(),
    flight: flight ? { height: flight.height, x: flight.x, z: flight.z } : null,
  }
}
function peers(dt) {
  for (const [id, r] of remote)
    if (!net.peers.has(id) || net.peers.get(id).pose?.dim !== s.dim) {
      r.dispose()
      remote.delete(id)
    }
  for (const [id, { pose: v, slot }] of net.peers) {
    if (!v || v.dim !== s.dim) continue
    if (!remote.has(id)) {
      const a = new Avatar(scene, slot, 'PILOT 0' + (slot + 1)),
        ship = new Ship(scene, slot),
        swarm = new Swarm(scene)
      remote.set(id, {
        a,
        ship,
        swarm,
        prev: { ...v },
        dispose() {
          a.dispose()
          ship.dispose()
          swarm.clear()
        },
      })
    }
    const r = remote.get(id),
      prev = r.prev
    for (const k of ['x', 'y', 'z']) prev[k] = T.MathUtils.lerp(prev[k], v[k], 1 - Math.exp(-dt * 26))
    const q = { ...v, x: prev.x, y: prev.y, z: prev.z }
    r.a.draw(t, q, q, world.floors)
    r.ship.draw(t, q, fx)
    r.swarm.remote(v.bots, q, dt)
  }
}
function heading(x, z) {
  const a = Math.atan2(x - p.x, p.z - z) + rig.yaw
  return ['↑', '↗', '→', '↘', '↓', '↙', '←', '↖'][((Math.round((a * 4) / Math.PI) % 8) + 8) % 8]
}
function status(alt) {
  const [x, z] = pads[p.slot]
  let msg = '',
    banner = ''
  if (p.mode === 'BOARDED_COUNTDOWN') banner = 'T − ' + Math.ceil(3 - p.time)
  else if (p.mode === 'ROCKET_ASCENT')
    banner =
      p.time < 0.58
        ? 'BLAST OFF!'
        : Math.floor(alt).toLocaleString('en-US') + ' m  ·  +$' + fmt(p.flight.paid)
  else if (summaryEnd > t) banner = summary
  else if (diving(p)) banner = Math.floor(alt).toLocaleString('en-US') + ' m'
  if (diving(p)) {
    const next = stacks[s.dim].findLast((a) => a.y <= p.y)
    if (next)
      msg = heading(next.x, next.z) + ' ' + next.name + ' · ' + Math.round(flat(next.x, next.z)) + ' away'
  } else if (p.ground >= 0 && !riding(p)) {
    const a = stacks[s.dim][p.ground],
      left = chestTime(s, a.i)
    if (left)
      msg = a.i === 7 ? 'R · Rank up    /    T · Dimensions' : 'Chest refills in ' + clock(left).slice(3)
    else if (command !== 'loot') msg = heading(a.x, a.z) + ' Treasure chest'
  } else if (command === 'home')
    msg = heading(x, z) + ' Pad ' + (p.slot + 1) + ' · ' + Math.round(flat(x, z)) + ' away'
  else if (command === 'field') msg = heading(x - 5.4, z + 6.71) + ' Solar fuel'
  else if (command === 'launch') msg = 'Predicted peak · ' + Math.floor(plan(s).peak) + ' m'
  hud.draw(s, p, alt, action, msg, banner)
}
window.addEventListener('pointerdown', () => audio.start())
window.addEventListener('keydown', (e) => {
  if (hud.dialog.open) return
  if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault()
  if (e.repeat) return
  audio.start()
  keys.add(e.code)
  const k = e.code.slice(3)
  if (['F', 'R', 'B', 'T', 'G', 'H'].includes(k)) hud.open(k)
  if (k === 'M') hud.mute()
  if (k === 'E') activate()
  if (e.code === 'Space') space()
})
window.addEventListener('keyup', (e) => {
  keys.delete(e.code)
  if (e.code === 'KeyE') held = false
})
window.addEventListener('blur', () => {
  cancel()
  saveNow()
})
setInterval(() => {
  if (document.hidden && net.code) net.tick(0.1, pose(p.flight?.meters ?? Math.max(0, p.y * M)))
}, 200)
window.addEventListener('pagehide', () => {
  saveNow()
  net.leave()
})
view.onpointerdown = (e) => {
  view.setPointerCapture(e.pointerId)
  drag = { x: e.clientX, y: e.clientY, d: 0, button: e.button }
  if (e.button === 0 && command === 'scoop') activate()
}
view.onpointermove = (e) => {
  if (!drag) return
  const dx = e.clientX - drag.x,
    dy = e.clientY - drag.y
  drag.x = e.clientX
  drag.y = e.clientY
  drag.d += Math.abs(dx) + Math.abs(dy)
  if (drag.d > 5) {
    rig.yaw -= dx * 0.006
    rig.pitch = T.MathUtils.clamp(rig.pitch + dy * 0.005, -1.35, 1.32)
    held = false
  }
}
view.onpointerup = (e) => {
  if (drag && drag.d < 5 && drag.button === 0 && command !== 'scoop') activate(true)
  held = false
  drag = null
}
view.onpointercancel = () => {
  held = false
  drag = null
}
view.oncontextmenu = (e) => e.preventDefault()
view.onwheel = (e) => (rig.zoom = T.MathUtils.clamp(rig.zoom + 0.006 * e.deltaY, 4.45, 24))
const stick = document.getElementById('stick')
document.getElementById('jump').onpointerdown = space
function steer(e) {
  const b = stick.getBoundingClientRect()
  stickX = e ? T.MathUtils.clamp((e.clientX - b.x - b.width / 2) / 24, -1, 1) : 0
  stickZ = e ? T.MathUtils.clamp((e.clientY - b.y - b.height / 2) / 24, -1, 1) : 0
  stick.firstChild.style.transform = 'translate(' + stickX * 23 + 'px,' + stickZ * 23 + 'px)'
}
stick.onpointerdown = (e) => {
  stick.setPointerCapture(e.pointerId)
  steer(e)
}
stick.onpointermove = (e) => {
  if (stick.hasPointerCapture(e.pointerId)) steer(e)
}
stick.onlostpointercapture = () => steer(null)
let resolution = 1,
  frames = 0,
  frameTime = 0,
  next = 0
function resize() {
  camera.aspect = innerWidth / innerHeight
  camera.updateProjectionMatrix()
  renderer.setPixelRatio(
    resolution * Math.min(1.6, devicePixelRatio, Math.sqrt(2500000 / (innerWidth * innerHeight))),
  )
  renderer.setSize(innerWidth, innerHeight, false)
}
resize()
window.addEventListener('resize', resize)
function frame(now) {
  if (now < next - 1) {
    requestAnimationFrame(frame)
    return
  }
  next = Math.max(now - 1000 / 60, next) + 1000 / 60
  const dt = Math.max(0, Math.min((now - last) / 1000, 0.05))
  last = now
  t += dt
  s.elapsed += dt
  if (++frames >= 90) {
    const fps = 90000 / (now - frameTime),
      before = resolution
    resolution = T.MathUtils.clamp(resolution + (fps < 47 ? -0.09 : fps > 58 ? 0.045 : 0), 0.7, 1)
    if (before !== resolution) resize()
    frames = 0
    frameTime = now
  }
  fx.begin()
  for (let move of world.moves) move(t, fx, s, p, dt)
  for (const a of world.orbs) {
    a.orb.visible = !s.orbs.includes(a.id)
    a.orb.rotation.y = t * 1.65
  }
  physics(dt)
  decide()
  const was = s.bag
  field.collect(s, p, t, dt, held && command === 'scoop' && !hud.dialog.open, fx, audio)
  swarm.tick(s, p, t, dt, field, fx)
  if (was < capacity(s) && s.bag >= capacity(s)) {
    hud.notify('Backpack full!', 1.39)
    audio.play('ready')
    held = false
    saveNow()
  }
  field.draw(t, fx, s)
  ring.visible = !riding(p) && p.ground === -1
  ring.children.at(-1).visible = flat(...pads[p.slot]) > 5.84 && performance.now() > hud.until && s.rocket < 4
  ring.children.at(-1).position.y = rockets[s.rocket].h + 1.19 + Math.sin(2 * t) * 0.11
  const data = pose(p.flight?.meters ?? Math.max(0, p.y * M))
  ship.draw(t, data, fx)
  avatar.draw(t, p, s, world.floors)
  net.tick(dt, data)
  peers(dt)
  rig.update(p, s, dt)
  sky(t, camera, p, s.dim)
  status(data.alt)
  fx.update(dt)
  if (t - lastSave >= 10) saveNow()
  renderer.render(scene, camera)
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
