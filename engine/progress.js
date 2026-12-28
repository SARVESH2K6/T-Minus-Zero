import { catalog, capacity, fuelCap, price, rpm, dims, stacks, botSlots } from '../config/gameData.js'
export const KEY = 'tminuszero.v1'
export function fresh() {
  return {
    v: 1,
    lockers: {},
    dim: 0,
    cash: 0,
    gems: 0,
    rank: 0,
    rp: 0,
    tool: 0,
    pack: 0,
    rocket: 0,
    bag: 0,
    tank: 0,
    best: 0,
    bestRun: 0,
    peak: -1,
    elapsed: 0,
    finish: 0,
    flights: 0,
    levels: [0, 0, 0, 0, 0],
    unlocked: [0],
    summits: [],
    perks: [],
    orbs: [],
    visited: [],
    opened: {},
    inventory: [],
    equipped: [],
    milestones: [],
  }
}
const nat = (n) => Number.isSafeInteger(n) && n >= 0
const list = (v, max) => Array.isArray(v) && new Set(v).size === v.length && v.every((n) => nat(n) && n < max)
export function valid(s) {
  if (
    !s ||
    s.v !== 1 ||
    !['cash', 'rank', 'rp', 'gems', 'dim', 'tool', 'pack', 'rocket', 'flights'].every((k) => nat(s[k])) ||
    s.dim > 2 ||
    Math.max(s.rocket, s.tool, s.pack) > 7
  )
    return false
  if (
    !['elapsed', 'bestRun', 'best', 'bag', 'tank', 'finish'].every(
      (k) => Number.isFinite(s[k]) && s[k] >= 0,
    ) ||
    s.bag > capacity(s) ||
    s.tank > fuelCap(s)
  )
    return false
  if (
    ![-1, 0, 1, 2].includes(s.peak) ||
    !Array.isArray(s.levels) ||
    s.levels.length !== 5 ||
    !s.levels.every(nat)
  )
    return false
  if (
    !list(s.unlocked, 3) ||
    !s.unlocked.includes(s.dim) ||
    !s.unlocked.includes(0) ||
    !list(s.summits, 3) ||
    !list(s.orbs, 72) ||
    !list(s.perks, 8) ||
    !list(s.visited, 24) ||
    !list(s.milestones, 24)
  )
    return false
  if (
    !s.lockers ||
    typeof s.lockers !== 'object' ||
    Array.isArray(s.lockers) ||
    !Object.entries(s.lockers).every(
      ([key, a]) =>
        nat(+key) &&
        +key <= 2 &&
        a &&
        [a.tool, a.pack, a.rocket].every((k) => nat(k) && k < 8) &&
        nat(a.cash) &&
        [a.bag, a.tank].every((v) => Number.isFinite(v) && v >= 0) &&
        a.bag <= capacity(a) &&
        a.tank <= fuelCap(a),
    )
  )
    return false
  if (
    !s.opened ||
    Array.isArray(s.opened) ||
    typeof s.opened !== 'object' ||
    !Object.entries(s.opened).every(([k, v]) => nat(+k) && +k < 24 && nat(v))
  )
    return false
  return (
    Array.isArray(s.inventory) &&
    s.inventory.every((n) => nat(n) && n < 18) &&
    list(s.equipped, s.inventory.length) &&
    s.equipped.length <= botSlots(s)
  )
}
export function load() {
  try {
    let s = JSON.parse(localStorage.getItem(KEY))
    if (valid(s)) return s
  } catch {}
  return fresh()
}
export function save(s, key = KEY) {
  try {
    if (!valid(s)) return false
    localStorage.setItem(key, JSON.stringify(s))
    return true
  } catch {
    return false
  }
}
export function buy(s, key) {
  const item = catalog[key]?.[s[key] + 1]
  if (!item || s.cash < price(s, item)) return false
  s.cash -= price(s, item)
  s[key]++
  return true
}
export function chestTime(s, i, now = Date.now()) {
  return Math.max(0, Math.ceil(((s.opened[8 * s.dim + i] || 0) - now) / 1000))
}
export function loot(s, i, now = Date.now()) {
  const k = 8 * s.dim + i
  if (!s.visited.includes(k) || chestTime(s, i, now) > 0) return false
  const island = stacks[s.dim][i]
  s.opened[k] = now + 900000
  s.gems += island.gems
  s.cash += island.cash
  if (!s.perks.includes(i)) s.perks.push(i)
  return true
}
export function discover(s, i) {
  const k = 8 * s.dim + i
  if (i === 7) {
    s.peak = Math.max(s.peak, s.dim)
    if (!s.summits.includes(s.dim)) s.summits.push(s.dim)
    if (s.dim === 2 && !s.finish) s.finish = s.elapsed
  }
  if (s.visited.includes(k)) return false
  s.visited.push(k)
  return true
}
export function rankUp(s) {
  if (s.peak < 0) return false
  s.rank++
  s.rp += rpm(s)
  Object.assign(s, {
    lockers: {},
    cash: 0,
    bag: 0,
    tank: 0,
    tool: 0,
    rocket: 0,
    pack: 0,
    peak: -1,
    bestRun: 0,
    visited: [],
    opened: {},
    milestones: [],
  })

  for (let i = 1; i <= 2; i++)
    if (s.rank >= dims[i].rank && s.summits.includes(i - 1) && !s.unlocked.includes(i)) s.unlocked.push(i)
  return true
}
export function learn(s, i) {
  if (!nat(i) || i >= 5 || s.rp < s.levels[i] + 1) return false
  s.rp -= ++s.levels[i]
  return true
}
