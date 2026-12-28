import {
  dims,
  stacks,
  fmt,
  clock,
  capacity,
  fuelCap,
  price,
  botSlots,
  skills,
  capsules,
  bots,
  rpm,
  catalog,
  rockets,
  pads,
} from '../config/gameData.js'
import { chestTime, buy, learn } from '../engine/progress.js'
import { hatch, fuse, equip, strength } from '../engine/fuelbots.js'
import { riding, diving } from '../engine/player.js'
const $ = (id) => document.getElementById(id)
const paths = {
  coin: '<circle cx="24" cy="24" r="21" fill="#ff9e13"/><circle cx="24" cy="24" r="16.5" stroke="#ffe557" stroke-width="5" fill="#ffb418"/><path d="M24 10v28m8-19c-1-7-17-6-16 1s17 1 16 9-16 6-17 0" stroke="#fff8a7" stroke-width="4.5" fill="none"/>',
  gem: '<path fill="#08aff9" d="M3 19 13 7h22l10 12-21 24Z"/><path fill="#57ecff" d="M4 19h40M13 8l11 34L35 8M14 19 24 8l10 11" stroke="#d1faff" stroke-width="2.3"/>',
  pilot:
    '<rect fill="#fff" x="6" y="5" width="36" height="38" rx="15"/><rect x="8" y="12" width="32" height="23" rx="9" fill="#07548d"/><path stroke="#6de8ff" d="M14 21q0-4 8-4"/><path stroke="#ff6526" d="M5 20v9m38-9v9"/>',
  B: '<path fill="#ffd529" d="m9 16 30 0 4 26H5Z"/><path fill="none" stroke="#ffe9a0" stroke-width="5" d="M17 19V9q7-11 14 0v10"/><path fill="#ff9342" d="M7 32h34v9H7Z"/><path fill="#fff" d="m24 20 2 5 6 1-4 4 .8 6-5-3-5 3 1-6-4-4 6-1Z" stroke-width="2"/>',
  F: '<path d="M24 4V16M4 21v12m40-12v12" stroke="#f3f8ff" stroke-width="5"/><circle cx="24" cy="5" r="4" fill="#ffda58"/><rect x="5" y="12" width="38" height="29" rx="9" fill="white"/><rect x="9" y="19" width="30" height="16" fill="#132653" rx="7"/><path stroke="#3afaff" stroke-width="4" d="M17 24v6m14-6v6"/>',
  T: '<ellipse cx="24" cy="38" rx="21" ry="6" fill="#09b8fa"/><ellipse cx="24" cy="33" rx="17" ry="5" fill="#90ffff"/><path d="M24 34C21 30 10 21 10 14a14 13 0 0 1 28 0c0 7-10 16-14 20Z" fill="#fff"/><circle cx="24" cy="14" r="5.6" fill="#16edc3"/>',
  R: '<path d="M6 8 24 3l18 5v16q-1 12-18 21Q7 36 6 24Z" fill="#ffda38"/><path d="m12 23 12-12 12 12m-24 9 12-12 12 12" stroke="#ff7921" stroke-width="5" fill="none"/><path d="m12 20 12-11 12 11m-24 10 12-11 12 11" stroke="white" stroke-width="4" fill="none"/>',
  cup: '<path fill="#ffc721" d="M12 5h24v9c0 7-4 12-9 14v8h7v6H14v-6h7v-8c-6-2-9-7-9-14Z"/><path d="M12 9H3q0 15 13 15M36 9h9q0 15-13 15" stroke="#ffd932" fill="none" stroke-width="4"/><path d="M17 10v7" stroke="#fff" stroke-width="4"/>',
  ship: '<path fill="#fa4743" d="m16 20-11 9v13l19-9 19 9V29L32 20Z"/><path fill="white" d="M24 2Q12 11 15 35h18Q36 11 24 2Z"/><circle fill="#09bbfa" cx="24" cy="19" r="5"/><path fill="#ffcc24" d="m19 36 5 10 5-10Z"/>',
  pack: '<path fill="#ff9430" d="M7 18Q7 5 17 5h14q10 0 10 13v24H7Z"/><rect x="11" y="23" width="26" height="17" rx="4" fill="#ffcc36"/><path d="M15 15h18M16 28h16"/>',
  crew: '<g fill="white" stroke="none"><circle cx="17" cy="15" r="9"/><circle cx="35" cy="17" r="7"/><path d="M1 41V34q1-19 32-5v12m-2-15q16-2 16 10v5H37V31Z"/></g>',
  sound:
    '<path fill="white" stroke="none" d="M3 16h9L25 5v38L12 32H3Z"/><path d="M31 15q9 9 0 18m6-25q15 16 0 32" stroke="white" stroke-width="5" fill="none"/>',
  mute: '<path fill="white" stroke="none" d="M3 16h9L25 5v38L12 32H3Z"/><path d="m32 18 12 12m0-12L32 30" stroke="white" stroke-width="4"/>',
}
const svg = (n) =>
  '<svg viewBox="0 0 48 48" stroke="#102046" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">' +
  paths[n] +
  '</svg>'
const icon = (n) => '<i>' + svg(n) + '</i>'
const btn = (k, text, style = '', disabled = false) =>
  '<button class="' +
  style +
  '" data-go="' +
  k +
  '" ' +
  (disabled ? 'disabled' : '') +
  '>' +
  text +
  '</button>'
const row = (title, sub, end, n = '') =>
  '<div class="row">' +
  (n ? icon(n) : '') +
  '<div>' +
  title +
  '<small>' +
  sub +
  '</small></div>' +
  end +
  '</div>'
const set = (id, v) => {
  if ($(id).textContent !== String(v)) $(id).textContent = v
}
const meters = (v) => Math.floor(v).toLocaleString('en-US') + ' m'
export class HUD {
  constructor(api) {
    this.api = api
    this.dialog = $('modal')
    this.page = ''
    this.tab = 'tool'
    this.until = 0
    document.querySelectorAll('[data-icon]').forEach((el) => (el.innerHTML = svg(el.dataset.icon)))
    $('rail').innerHTML = [
      ['B', 'Shop', '#4dd9ff', '#0774ee'],
      ['F', 'Bots', '#c98dff', '#8436ee'],
      ['T', 'Travel', '#36eda4', '#06ae84'],
      ['R', 'Rank', '#ffdb4b', '#ff7e1d'],
    ]
      .map(
        ([k, n, a, b]) =>
          '<button data-page="' +
          k +
          '" style="--a:' +
          a +
          ';--b:' +
          b +
          '">' +
          icon(k) +
          '<span>' +
          n +
          '</span><kbd>' +
          k +
          '</kbd></button>',
      )
      .join('')
    document.querySelectorAll('[data-page]').forEach((el) => (el.onclick = () => this.open(el.dataset.page)))
    $('cross').onclick = () => this.close()
    this.dialog.onclose = () => (this.page = '')
    this.dialog.onclick = (e) => {
      const b = e.target.closest('[data-go]')
      if (b) this.click(b.dataset.go)
    }
    $('mute').onclick = () => this.mute()
    $('mute').innerHTML = icon('sound')
    $('act').onpointerdown = (e) => {
      e.preventDefault()
      $('act').setPointerCapture(e.pointerId)
      this.api.press()
    }
    $('act').onlostpointercapture = () => this.api.release()
  }
  mute() {
    this.api.audio.mute()
    $('mute').innerHTML = icon(this.api.audio.muted ? 'mute' : 'sound')
  }
  notify(text, duration = 2) {
    set('toast', text)
    this.until = performance.now() + duration * 1000
  }
  close() {
    this.page = ''
    this.dialog.close()
  }
  open(page, note = '') {
    const { s, p } = this.api.data(),
      net = this.api.net
    if (riding(p)) {
      this.notify('Available after ejection')
      return
    }
    this.api.cancel()
    this.page = page
    let title = '',
      html = ''
    if (page === 'B') {
      title = 'Outfitters · $' + fmt(s.cash)
      html =
        '<div class="flex">' +
        ['tool', 'pack', 'rocket']
          .map((k, i) => btn('tab:' + k, ['Tools', 'Packs', 'Rockets'][i], this.tab === k ? 'blue' : ''))
          .join('') +
        '</div>'
      html += catalog[this.tab]
        .map((v, i) => {
          let status = i <= s[this.tab] ? (i === s[this.tab] ? 'Equipped' : 'Owned') : '$' + fmt(price(s, v))
          const can = i === s[this.tab] + 1 && s.cash >= price(s, v)
          return row(
            'T' + (i + 1) + ' · ' + v.name,
            v.power
              ? fmt(v.power) + ' fuel per hit · ' + v.radius + ' range'
              : v.tank
                ? fmt(v.peak) + ' m · ' + fmt(v.tank) + ' fuel · ' + v.rate + '× cash'
                : fmt(v.capacity) + ' fuel capacity',
            btn('buy', status, can ? 'green' : '', !can),
            v.tank ? 'ship' : v.power ? 'B' : 'pack',
          )
        })
        .join('')
    } else if (page === 'F') {
      title = 'FuelBots · ' + fmt(s.gems) + ' gems'
      html =
        '<p>Hatch a capsule or fuse three matching bots for 2.5× power. Each capsule has a 62% / 29% / 9% draw.</p><div class="flex">' +
        capsules.map(([n, c], i) => btn('hatch:' + i, n + ' · ' + fmt(c), 'blue', s.gems < c)).join('') +
        '</div>'
      html += row(
        'Equipped ' + s.equipped.length + ' / ' + botSlots(s),
        s.perks.includes(4) ? 'Direct feed online' : 'Bots deliver to your pack',
        btn('equip', 'Equip best', 'green'),
      )
      if (!s.inventory.length)
        html +=
          '<p>Earn gems for altitude milestones and island chests. The first full flight and chest pay for a Basic capsule.</p>'
      s.inventory.forEach((id, i) => {
        const b = bots[id % 9],
          on = s.equipped.includes(i)
        html += row(
          (id >= 9 ? 'Shiny ' : '') + b.name,
          b.rarity + ' · ' + fmt(strength(id) * (1 + s.levels[3] * 0.3)) + ' fuel/s',
          (id < 9 && s.inventory.indexOf(id) === i && s.inventory.filter((k) => k === id).length >= 3
            ? btn('fuse:' + id, 'Fuse', 'blue')
            : '') +
            btn(
              'wear:' + i,
              on ? 'Remove' : 'Equip',
              on ? '' : 'green',
              !on && s.equipped.length >= botSlots(s),
            ),
          'F',
        )
      })
    } else if (page === 'T') {
      title = 'Sky transit'
      html =
        '<div class="flex">' +
        dims
          .map((d, i) =>
            btn(
              'dim:' + i,
              d.name + (s.unlocked.includes(i) ? '' : ' · R' + d.rank),
              i === s.dim ? 'blue' : '',
              !s.unlocked.includes(i) || i === s.dim,
            ),
          )
          .join('') +
        '</div>'
      html += btn('travel:-1', 'Return to my rocket', 'wide green')
      stacks[s.dim].forEach((a, i) => {
        const found = s.visited.includes(8 * s.dim + i),
          left = chestTime(s, i)
        html += row(
          a.name,
          meters(a.altitude) +
            ' · ' +
            (left ? 'Refills ' + clock(left).slice(3) : fmt(a.gems) + ' gems') +
            ' · ' +
            a.perk,
          btn('travel:' + i, found ? 'Travel' : 'Locked', 'blue', !found),
          'T',
        )
      })
      html +=
        '<p>Reach each summit and rank up to unlock the next dimension. Each world has its own equipment and wallet.</p>'
    } else if (page === 'R') {
      title = 'Rank ' + s.rank + ' · ' + s.rp + ' RP'
      html = skills
        .map(([name, v], i) =>
          row(
            name + ' · Lv ' + s.levels[i],
            v + ' per level',
            btn('learn:' + i, 1 + s.levels[i] + ' RP', 'blue', s.levels[i] >= s.rp),
            'R',
          ),
        )
        .join('')
      html +=
        '<p>Rank up on a summit run. Your equipment, wallets, fuel, travel destinations and chests reset across worlds. Keep gems, bots, orbs, skills and unlocked worlds.</p>' +
        btn(
          'prestige',
          s.peak < 0 ? 'Reach a summit to rank up' : 'Rank up · +' + rpm(s) + ' RP',
          'wide green',
          s.peak < 0,
        )
    } else if (page === 'G') {
      title = net.code ? 'Room ' + net.code : 'Launch crew'
      if (net.code) {
        html =
          '<p>Pilot ' +
          (net.slot + 1) +
          ' · ' +
          (net.peers.size + 1) +
          ' / 4 pilots. Fuel above 10% before the group countdown.</p>' +
          btn('copy', 'Copy code', 'wide blue') +
          (net.host ? btn('race', 'Start synchronized launch', 'wide green') : '') +
          btn('leave', net.host && !net.patchRooms ? 'End room' : 'Leave room', 'wide')
      } else
        html =
          '<p>Each pilot gets their own pad. ' +
          (net.patchRooms
            ? 'Share your six-character room code with up to three friends.'
            : location.protocol === 'file:'
              ? 'Open the file in another tab, or use the bundled room server for other devices.'
              : 'Open the same room server URL on each device.') +
          '</p>' +
          btn('host', 'Host room', 'wide green') +
          '<div class="flex"><input id="roominput" maxlength="6" placeholder="CODE">' +
          btn('join', 'Join room', 'blue') +
          '</div>'
    } else if (page === 'V') {
      title = 'Galactic Champion'
      html =
        icon('cup') +
        '<p>You reached the Corona Temple in Astral Void.</p>' +
        row('Completion time', 'Active play', clock(s.finish)) +
        row('Personal best', 'All dimensions', meters(s.best)) +
        row('Flights', 'Across all ranks', s.flights) +
        btn('close', 'Keep flying', 'wide green')
    } else if (page === 'P') {
      title = 'Confirm rank ' + (s.rank + 1)
      html =
        '<p>Start a new climb and earn ' +
        rpm(s) +
        ' permanent RP. Reset all equipment, cash and travel destinations?</p>' +
        btn('confirm', 'Rank up', 'wide green') +
        btn('close', 'Cancel', 'wide')
    } else {
      title = 'Flight manual'
      html =
        '<p>Hold E near fuel. Walk to the green ring to transfer, then press E to fly. Full tanks reach higher islands. Land near the chest and press E. Use T to return home.</p>'
      for (const [k, v] of [
        ['Move / steer', 'WASD or arrows'],
        ['Orbit / zoom', 'Drag / wheel'],
        ['Scoop / interact', 'Hold E or click'],
        ['Jump / eject / glider', 'Space'],
        ['Shop / bots / travel', 'B / F / T'],
        ['Rank / sound / crew', 'R / M / G'],
      ])
        html += row(k, '', '<span>' + v + '</span>')
      html +=
        row(
          'Time · ' + clock(s.elapsed),
          'Best ' + meters(s.best) + ' · ' + s.flights + ' flights',
          btn('shadows', 'Shadows ' + (this.api.shadow() ? 'on' : 'off')),
        ) + btn('travel:-1', 'Back to my pad', 'wide blue')
      if (s.finish) html += btn('trophy', 'Galactic Champion · ' + clock(s.finish), 'wide green')
    }
    this.dialog.querySelector('main').innerHTML =
      '<h2>' + title + '</h2><div class="note" id="feedback"></div>' + html
    set('feedback', note)
    if (!this.dialog.open) this.dialog.showModal()
  }
  async click(op) {
    const [k, arg] = op.split(':'),
      i = Number(arg),
      { s, p } = this.api.data(),
      net = this.api.net
    let note = ''
    if (k === 'tab') this.tab = arg
    if (k === 'buy' && buy(s, this.tab)) {
      this.api.audio.play('buy')
      note = catalog[this.tab][s[this.tab]].name + ' equipped'
    }
    if (k === 'learn' && learn(s, i)) this.api.audio.play('buy')
    if (k === 'fuse' && fuse(s, i)) {
      note = 'Shiny ' + bots[i].name + ' unlocked'
      this.api.audio.play('win')
    }
    if (k === 'hatch') {
      const id = hatch(s, i)
      if (id !== null) {
        note = bots[id].rarity + ' · ' + bots[id].name + ' hatched!'
        this.api.audio.play('collect')
      }
    }
    if (k === 'wear') {
      if (s.equipped.includes(i)) s.equipped = s.equipped.filter((n) => n !== i)
      else if (s.equipped.length < botSlots(s)) s.equipped.push(i)
    }
    if (k === 'equip') equip(s)
    if (k === 'prestige') return this.open('P')
    if (k === 'trophy') return this.open('V')
    if (k === 'confirm') {
      this.close()
      this.api.rank()
      return
    }
    if (k === 'travel' || k === 'dim') {
      this.close()
      this.api.warp(k === 'dim' ? i : s.dim, k === 'dim' ? -1 : i)
      return
    }
    if (k === 'close') return this.close()
    if (k === 'copy') {
      try {
        await navigator.clipboard.writeText(net.code)
        note = 'Code copied'
      } catch {
        note = 'Room code ' + net.code
      }
    }
    if (k === 'host' || k === 'join') {
      const code = k === 'join' ? $('roominput').value.toUpperCase().trim() : ''
      if (k === 'join' && !code) return set('feedback', 'Enter the code from the host.')
      try {
        await net.start(code)
        note = 'Room ready'
      } catch (e) {
        note = e.message
      }
    }
    if (k === 'leave') {
      net.leave()
      return this.close()
    }
    if (k === 'race') {
      this.close()
      net.race()
      return
    }
    if (k === 'shadows') this.api.shadow(true)
    this.api.save()
    if (this.page) this.open(this.page, note)
  }
  draw(s, p, alt, action, prompt, banner) {
    const net = this.api.net
    set('cash', '$' + fmt(s.cash))
    set('gems', fmt(s.gems))
    set('rank', 'RANK ' + s.rank)
    set('dim', 'D' + (s.dim + 1) + ' · ' + dims[s.dim].name)
    set('best', meters(s.best))
    set('alt', meters(alt))
    set('code', net.code || 'Co-op')
    set('fuel', fmt(s.bag) + ' / ' + fmt(capacity(s)) + ' FUEL')
    $('fuelbar').style.width = Math.min(100, (100 * s.bag) / capacity(s)) + '%'
    $('tank').lastElementChild.textContent =
      rockets[s.rocket].name + '  ·  ' + Math.floor((s.tank / fuelCap(s)) * 100) + '%'
    $('toast').hidden = performance.now() > this.until
    $('logo').hidden = !!banner
    set('flight', banner)
    set('target', prompt)
    const [key, text, style] = action
    $('act').hidden = !text
    if (text && this.action !== action.join()) {
      this.action = action.join()
      $('act').className = style || ''
      $('act').innerHTML = '<kbd>' + key + '</kbd>' + text
    }
    let a = stacks[s.dim],
      pos = 0
    for (let i = 0; i < 8; i++) {
      const low = a[i - 1]?.altitude || 0
      pos += Math.max(0, Math.min(1, (alt - low) / (a[i].altitude - low))) * 12.5
    }
    $('climber').style.bottom = pos + '%'
    const k = s.dim + ':' + s.visited.join()
    if (k !== this.ladder) {
      this.ladder = k
      $('ticks').innerHTML = a
        .map(
          (v, i) =>
            '<div class="tick ' +
            (s.visited.includes(8 * s.dim + i) ? 'found' : '') +
            '" style="bottom:' +
            12.5 * (i + 1) +
            '%"><span>' +
            meters(v.altitude) +
            '</span></div>',
        )
        .join('')
    }
    const scores = net.code
      ? [[net.slot, alt], ...[...net.peers.values()].map((v) => [v.slot, v.pose?.alt || 0])]
          .sort((a, b) => b[1] - a[1])
          .map(([i, h]) => (i === net.slot ? 'You' : 'Pilot ' + (i + 1)) + ' · ' + meters(h))
          .join('<br>')
      : ''
    if (this.score !== scores) {
      $('scores').innerHTML = scores
      this.score = scores
    }
  }
}
