// Patch injects its room SDK into the player. Keep solo flight available without it.
import { legalPose } from './pose.js'
const encoder = new TextEncoder()
const decoder = new TextDecoder()
export class Room {
  constructor(api) {
    this.api = api
    this.patchRooms = true
    this.slot = 0
    this.peers = new Map()
    this.elapsed = 0
  }
  get host() {
    return this.room?.isHost ?? true
  }
  get code() {
    return this.room?.code ?? ''
  }
  async start(code = '') {
    if (this.room || this.joining) throw Error('Already connecting')
    const rooms = window.patch?.rooms
    if (!rooms) throw Error('Open the game on Patch to use co-op.')
    if (code && !/^[A-Z0-9]{6}$/.test(code)) throw Error('Enter a six-character code.')
    this.joining = true
    let room
    try {
      room = code ? await rooms.join(code) : await rooms.create({ max: 4, listed: false })
    } finally {
      this.joining = false
    }
    this.room = room
    // Keep pilots on the same pad when other pilots depart or the host changes.
    const sync = () => {
      if (this.room !== room) return
      const ids = room.players.map((p) => p.id)
      const pads = [0, 1, 2, 3].map((i) => (ids.includes(room.data?.pads?.[i]) ? room.data.pads[i] : null))
      for (const id of ids) if (!pads.includes(id)) pads[pads.indexOf(null)] = id
      if (room.isHost && JSON.stringify(pads) !== JSON.stringify(room.data?.pads)) room.setData({ pads })
      for (const id of this.peers.keys()) if (!ids.includes(id)) this.peers.delete(id)
      for (const id of ids) {
        const slot = pads.indexOf(id)
        if (id === room.me.id) {
          if (this.slot !== slot) {
            this.slot = slot
            this.api.assign(slot)
          }
        } else if (this.peers.get(id)?.slot !== slot) this.peers.set(id, { slot })
      }
    }
    for (const event of ['join', 'leave', 'host', 'data']) room.on(event, sync)
    room.on('stream', (bytes, id) => {
      const peer = this.peers.get(id)
      if (this.room !== room || !peer) return
      try {
        const pose = JSON.parse(decoder.decode(bytes))
        if (legalPose(pose) && pose.slot === peer.slot && pose.dim < 3) peer.pose = pose
      } catch {
        /* Ignore an invalid update. */
      }
    })
    room.on('message', (msg, from) => {
      if (this.room !== room || from !== room.host || msg?.kind !== 'race') return
      const wait = msg.at - room.now()
      if (wait >= 0 && wait <= 3100) this.api.race(Date.now() + wait)
    })
    room.on('close', (event) => {
      if (room !== this.room) return
      this.reset()
      this.api.notify(event.message || 'Room disconnected')
    })
    sync()
  }
  tick(dt, pose) {
    if (!this.room || !this.peers.size) return
    this.elapsed += dt
    if (this.elapsed < 0.05) return
    this.elapsed = 0
    this.room.stream(encoder.encode(JSON.stringify(pose)))
  }
  race() {
    if (!this.room?.isHost) return
    this.room.send({ kind: 'race', at: this.room.now() + 3000 })
    this.api.race(Date.now() + 3000)
  }
  reset() {
    this.room = null
    this.peers.clear()
    if (this.slot) {
      this.slot = 0
      this.api.assign(0)
    }
  }
  leave() {
    const room = this.room
    this.reset()
    room?.leave()
  }
}
