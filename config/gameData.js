export const M = 4.5,
  pads = [
    [0, 0],
    [20, -20],
    [0, -40],
    [-20, -20],
  ]
export const spawn = (slot) => [pads[slot][0] - 2.35, pads[slot][1] + 8.4]
export const shops = [
  [-11, -3.6, 'B', 'Shop'],
  [11, -3.6, 'F', 'Bot lab'],
  [-12, -25, 'T', 'Transit'],
  [12, -25, 'R', 'Rank lab'],
]
export const dims = [
  {
    name: 'Terra Sky',
    rank: 0,
    mult: 1,
    gem: 1,
    top: 0x73d544,
    edge: 0x4caa4c,
    stone: 0x93543e,
    trim: 0x05bfff,
    sky: 0x1688fe,
    light: 0x8cdeff,
    islands: [
      'Breezeway Bluff',
      'Cloud Carousel',
      'Helios Relay',
      'Amethyst Drift',
      'Velocity Keep',
      'Selene Outpost',
      'Cinder Colony',
      'Sunspire Summit',
    ],
  },
  {
    name: 'Neon Zenith',
    rank: 2,
    mult: 15,
    gem: 3,
    top: 0x374a93,
    edge: 0x33f0ff,
    stone: 0x432e78,
    trim: 0xff59db,
    sky: 0x38158f,
    light: 0xf881e8,
    islands: [
      'Pulse Circuit',
      'Prism Express',
      'Signal City',
      'Flux Mine',
      'Overdrive',
      'Ion Array',
      'Ember District',
      'Ultraviolet Apex',
    ],
  },
  {
    name: 'Astral Void',
    rank: 5,
    mult: 250,
    gem: 8,
    top: 0x363253,
    edge: 0xffc946,
    stone: 0x321959,
    trim: 0xffd342,
    sky: 0x0a123d,
    light: 0x7654bc,
    islands: [
      'Starfall Garden',
      'Nebula Ferry',
      'Quasar Watch',
      'Dark Matter Well',
      'Event Horizon',
      'Eclipse Harbor',
      'Star Forge',
      'Corona Temple',
    ],
  },
]
export const tools = [
  'Rusty FuelScoop',
  'Alloy Shovel',
  'Pneumatic Harvester',
  'Cryo Vacuum',
  'Mining Laser',
  'Plasma Cutter',
  'Crystal Hyper-Laser',
  'Quantum Extractor',
].map((name, i) => ({
  name,
  cost: [0, 75, 350, 1800, 9500, 48000, 250000, 1500000][i],
  power: [2, 6, 18, 55, 180, 650, 2400, 10000][i],
  radius: [4.8, 5, 7, 8, 10, 12, 14, 22][i],
  delay: [0.21, 0.2, 0.18, 0.15, 0.13, 0.12, 0.1, 0.08][i],
}))
export const packs = [
  'Cardboard Pack',
  'Canister Pack',
  'Twin-Tank Pack',
  'Pressurized Cylinder',
  'Cryo-Cell Container',
  'Plasma Core Rig',
  'Antimatter Pack',
  'Dimensional Pocket',
].map((name, i) => ({
  name,
  cost: [0, 50, 250, 1200, 7500, 38000, 180000, 950000][i],
  capacity: [25, 100, 400, 1800, 8000, 35000, 160000, 1000000][i],
}))
export const rockets = [
  'Bottle Rocket',
  'Firework Tube',
  'Model Booster',
  'Twin-Fin Explorer',
  'Orbital Heavy',
  'Lunar Saturn-X',
  'Mars Starship',
  'Quantum Star-Liner',
].map((name, i) => ({
  name,
  cost: [0, 100, 600, 3500, 18000, 95000, 450000, 2200000][i],
  tank: packs[i].capacity,
  peak: [140, 320, 650, 1150, 1850, 2700, 3700, 5200][i],
  rate: [1, 2.2, 5, 12, 30, 80, 220, 650][i],
  burn: 3 + i * 0.83,
  h: 5.8 + i * 1.1,
  r: 0.82 + 0.092 * i,
}))
export const catalog = { tool: tools, pack: packs, rocket: rockets }
export const hues = [0xdd8344, 0xb6d7f7, 0xffb100, 0x39e4ff, 0xff374c, 0x397aff, 0xf054ff, 0xffcc26]
export const zones = [
  ['Solar', 1, 1, 0xff8520],
  ['Cryo', 2, 5, 0x2bdcff],
  ['Plasma', 4, 25, 0xcf4aff],
  ['Starlight', 6, 120, 0xffdd3a],
]
export const stacks = dims.map((d, dim) =>
  d.islands.map((name, i) => {
    const a = i * 1.72 + dim * 0.34
    const altitude = [110, 280, 580, 1050, 1700, 2500, 3500, 4800][i]
    return {
      i,
      name,
      altitude,
      y: altitude / M,
      x: i === 0 ? -21 : Math.sin(a) * 24,
      z: i === 0 ? -70 : -44 - Math.cos(a) * 25,
      r: i === 7 ? 15 : 12,
      gems: [15, 40, 100, 240, 550, 1200, 2800, 6000][i] * d.gem,
      cash: [150, 800, 4500, 22000, 110000, 550000, 2500000, 6000000][i] * d.mult,
      perk: [
        'Speed orbs',
        'Sky transit',
        'Extra bot slot',
        'Jump orbs',
        'Direct feed',
        'Gate fragment',
        'Super glider',
        'Rank shrine',
      ][i],
    }
  }),
)
export const skills = [
  ['Rocket thrust', '+20% altitude'],
  ['Cash multiplier', '+35% flight cash'],
  ['Scoop efficiency', '+25% yield'],
  ['Bot overclock', '+30% speed & yield'],
  ['Astro agility', '+10% movement'],
]
export const capsules = [
  ['Basic', 25],
  ['Tech', 250],
  ['Cosmic', 1800],
]
export const bots = [
  'Scout Bot',
  'Copper Drone',
  'Turbo Bot',
  'Cryo Drone',
  'Laser Sentinel',
  'Plasma Wasp',
  'Solar Wing',
  'Void Harvester',
  'Quantum Sovereign',
].map((name, i) => ({
  name,
  rate: [3, 8, 20, 65, 180, 500, 1800, 6000, 25000][i],
  color: [0x8dccff, 0xe6843d, 0x78fb45, 0x03faff, 0xff303b, 0xf344ff, 0xffaa12, 0x993aff, 0xffdc41][i],
  rarity: ['Common', 'Uncommon', 'Rare', 'Rare', 'Epic', 'Epic', 'Epic', 'Mythic', 'Legendary'][i],
}))
export const level = (s) => 1 + Math.max(s.tool, s.pack, s.rocket)
export const capacity = (s) => packs[s.pack].capacity
export const fuelCap = (s) => rockets[s.rocket].tank
export const price = (s, item) => item.cost * dims[s.dim].mult
export const botSlots = (s) => 2 + Number(s.perks.includes(2))
export const rpm = (s) => Math.floor(s.bestRun / 1000) + 2 * (s.peak + 1)
export const fmt = (v) => {
  const n = Math.min(5, Math.max(0, Math.floor(Math.log10(Math.max(v, 1)) / 3)))
  return n
    ? (v / 1000 ** n).toFixed(n === 1 ? 1 : 2).replace(/\.0+$/, '') + ['', 'K', 'M', 'B', 'T', 'Q'][n]
    : Math.floor(v).toString()
}
export const clock = (t) =>
  [Math.floor(t / 3600), Math.floor(t / 60) % 60, Math.floor(t) % 60]
    .map((v) => String(v).padStart(2, '0'))
    .join(':')
