// Each pilot owns an independent save. The host assigns pads and coordinates the race clock.
const legalPose = (p) =>
  p &&
  [p.x, p.y, p.z, p.face, p.bag, p.tank, p.swing, p.alt].every(Number.isFinite) &&
  [p.tool, p.pack, p.rocket, p.dim].every((v) => Number.isInteger(v) && v >= 0 && v < 8) &&
  Array.isArray(p.bots) &&
  p.bots.length <= 3 &&
  p.bots.every(
    (a) =>
      Array.isArray(a) &&
      Number.isInteger(a[0]) &&
      a[0] >= 0 &&
      a[0] < 18 &&
      a.slice(1, 4).every(Number.isFinite),
  ) &&
  (!p.flight || [p.flight.x, p.flight.z, p.flight.height].every(Number.isFinite))
export class Room {
  constructor(api) {
    this.api = api
    this.id = crypto.getRandomValues(new Uint32Array(2)).join('-')
    this.reset()
  }
  reset() {
    this.code = ''
    this.host = true
    this.slot = 0
    this.peers = new Map()
    this.elapsed = 0
    this.channel = null
    this.leader = null
  }
  post(data) {
    data.id = this.id
    if (this.channel instanceof WebSocket) {
      if (this.channel.readyState === 1) this.channel.send(JSON.stringify(data))
    } else this.channel?.postMessage(data)
  }
  async start(input = '') {
    if (this.channel) throw Error('Already connected')
    const code =
      input ||
      Array.from(
        crypto.getRandomValues(new Uint8Array(6)),
        (v) => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[v % 32],
      ).join('')
    if (!/^[A-Z0-9]{6}$/.test(code)) throw Error('Enter a six-character code.')
    return new Promise((resolve, reject) => {
      const fail = (reason) => {
        clearTimeout(timer)
        this.leave()
        reject(Error(reason))
      }
      const timer = setTimeout(() => fail('Room unavailable. Check the code and server.'), 5700)
      const open = () => {
        if (!input) {
          this.code = code
          try {
            localStorage.setItem('tmz-host-' + code, this.id)
          } catch {}
          clearTimeout(timer)
          resolve()
        } else this.post({ kind: 'join' })
      }
      const receive = (m) => {
        if (!m || m.id === this.id || (m.to && m.to !== this.id)) return
        if (!this.code) {
          if (m.kind === 'full') return fail('All four pads are occupied.')
          if (m.kind === 'welcome' && [1, 2, 3].includes(m.slot)) {
            clearTimeout(timer)
            this.code = code
            this.host = false
            this.slot = m.slot
            this.leader = m.id
            this.last = performance.now()
            this.api.assign(m.slot)
            resolve()
          }
          return
        }
        if (m.kind === 'bye') {
          if (m.id === this.leader) this.leave()
          else this.peers.delete(m.id)
          return
        }
        if (this.host) {
          if (m.kind === 'join') {
            if (this.peers.size >= 3) return this.post({ kind: 'full', to: m.id })
            const slot = [1, 2, 3].find((v) => ![...this.peers.values()].some((p) => p.slot === v))
            this.peers.set(m.id, { slot, at: performance.now() })
            this.post({ kind: 'welcome', slot, to: m.id })
            this.api.notify('Pilot ' + (slot + 1) + ' joined')
          } else if (m.kind === 'pose' && this.peers.has(m.id) && legalPose(m.pose)) {
            const peer = this.peers.get(m.id)
            peer.at = performance.now()
            peer.pose = m.pose
          }
        } else if (m.id === this.leader) {
          this.last = performance.now()
          if (m.kind === 'snapshot' && Array.isArray(m.users))
            this.peers = new Map(m.users.filter(([id, v]) => id !== this.id && legalPose(v.pose)))
          if (m.kind === 'race') this.api.race(m.at)
        }
      }
      if (location.protocol === 'file:') {
        const c = (this.channel = new BroadcastChannel('tmz-' + code))
        c.onmessage = (e) => receive(e.data)
        open()
      } else {
        const c = (this.channel = new WebSocket(
          (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/room/' + code,
        ))
        c.onopen = open
        c.onmessage = (e) => receive(JSON.parse(e.data))
        c.onerror = () => fail('Use the included room server to connect.')
        c.onclose = () => {
          if (this.channel === c) fail('Connection ended')
        }
      }
    })
  }
  race() {
    if (this.host && this.code) {
      const at = Date.now() + 3000
      this.post({ kind: 'race', at })
      this.api.race(at)
    }
  }
  tick(dt, pose) {
    if (!this.code) return
    this.elapsed += dt
    if (this.elapsed < 0.05) return
    this.elapsed = 0
    if (this.host) {
      for (const [id, v] of this.peers) if (performance.now() - v.at > 30000) this.peers.delete(id)
      if (this.peers.size)
        this.post({ kind: 'snapshot', users: [[this.id, { pose, slot: 0 }], ...this.peers] })
    } else if (performance.now() - this.last > 30000) this.leave()
    else this.post({ kind: 'pose', pose })
  }
  leave() {
    if (this.code) this.post({ kind: 'bye' })
    const guest = !this.host
    if (!guest && this.code)
      try {
        localStorage.removeItem('tmz-host-' + this.code)
      } catch {}
    this.channel?.close()
    this.reset()
    if (guest) this.api.assign(0)
  }
}
