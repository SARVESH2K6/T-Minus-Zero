import assert from 'node:assert/strict'
import { fresh, valid, discover, loot, rankUp, learn, buy } from './engine/progress.js'
import { pilot, enter, swept, walk, jump, diving } from './engine/player.js'
import { board, fly, eject, transfer } from './engine/rocket.js'
import { hatch, equip, fuse, strength } from './engine/fuelbots.js'
import { M, stacks, rockets, capacity, price, dims, catalog } from './config/gameData.js'
const noop = () => {}
for (let d = 0; d < 3; d++) {
  const s = fresh()
  s.dim = d
  s.unlocked = [0, 1, 2]
  let total = 0
  function launch() {
    const p = pilot(0)
    s.bag = capacity(s)
    for (let j = 0; j < 120; j++) transfer(s, 1 / 60)
    assert(board(p, s))
    for (let k = 0; k < 1500 && !diving(p); k++) fly(p, s, 1 / 60, noop)
    assert.equal(p.mode, 'SKYDIVING')
  }
  for (let i = 0; i < 8; i++) {
    const p = pilot(0)
    if (i) {
      const cost = ['tool', 'pack', 'rocket'].reduce((v, k) => v + price(s, catalog[k][i]), 0)
      while (s.cash < cost && s.flights < 80) launch()
      for (const k of ['tool', 'pack', 'rocket']) assert(buy(s, k), 'Not enough funds for ' + k + ' ' + i)
    }
    assert(!board(p, s))
    s.bag = capacity(s)
    for (let j = 0; j < 120; j++) transfer(s, 1 / 60)
    assert.equal(s.bag, 0)
    assert.equal(s.tank, capacity(s))
    const before = s.cash
    assert(board(p, s))
    assert(!board(p, s))
    for (let k = 0; k < 1500 && !diving(p); k++) fly(p, s, 1 / 60, noop)
    assert.equal(p.mode, 'SKYDIVING')
    assert.equal(s.cash - before, Math.round(rockets[i].peak * rockets[i].rate * dims[d].mult))
    jump(p)
    assert.equal(p.mode, 'GLIDING')
    jump(p)
    for (let k = 0; k < 400 && diving(p); k++)
      walk(p, 0.05, { x: 0, z: 0 }, s, stacks[d], (a) => discover(s, a.i))
    assert.equal(p.mode, 'GROUNDED')
    assert.equal(p.ground, i)
    assert(loot(s, i))
    assert(!loot(s, i))
    assert(valid(s))
    total += s.cash
  }
  assert(s.peak === d)
  assert(rankUp(s))
  assert(!rankUp(s))
  assert(learn(s, 0))
  assert.equal(s.opened[0], undefined)
  assert.equal(s.rocket, 0)
  assert(s.flights >= 8 && s.flights < 80)
  console.log(dims[d].name, 'all eight landings passed in ' + s.flights + ' launches')
}
const s = fresh(),
  p = pilot()
s.tank = 2.5
assert(!board(p, s))
s.tank = 5
assert(board(p, s))
fly(p, s, 3, noop)
fly(p, s, 0.5, noop)
eject(p, s, noop)
assert.equal(p.mode, 'SKYDIVING')
s.gems = 75
for (let i = 0; i < 3; i++)
  assert.equal(
    hatch(s, 0, () => 0),
    0,
  )
assert(fuse(s, 0))
assert.equal(strength(s.inventory[0]), 7.5)
assert(!fuse(s, 0))
assert(valid(s))
assert(!valid({ ...s, tank: -1 }))
assert(!valid({ ...s, pack: 999 }))
assert(!valid({ ...s, opened: [] }))
assert(!valid(null))
let cases = 0
for (const a of stacks.flat())
  for (let n = 0; n < 110; n++) {
    const t = n * 0.134,
      prev = { x: a.x + Math.sin(t) * 11, z: a.z + Math.cos(t) * 11, y: a.y + 1 },
      end = { ...prev, y: a.y - 27 }
    assert.equal(swept(prev, end, [a]), a)
    const p = { ...pilot(), ...prev, vy: -1000, mode: 'SKYDIVING' }
    walk(p, 0.05, { x: 0, z: 0 }, fresh(), [a], noop)
    assert.equal(p.y, a.y)
    cases++
  }
assert.equal(swept({ x: 1, z: 0, y: 2 }, { x: 2, z: 0, y: -5 }, [{ x: 1, y: 0, z: 0, w: 2, d: 2 }]).y, 0)
console.log(cases + ' landing positions, partial fuel, ejection, bot fusion and corrupted saves passed')
