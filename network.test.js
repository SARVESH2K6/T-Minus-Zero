import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import WS from 'ws'
import { Room } from './engine/network.js'
const port = 18376
const server = spawn(process.execPath, ['room-server.cjs'], {
  env: { ...process.env, PORT: String(port) },
  windowsHide: true,
})
server.stderr.pipe(process.stderr)
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const connections = []
globalThis.location = { host: 'localhost:' + port, protocol: 'http:' }
globalThis.WebSocket = class extends WS {
  constructor(url) {
    super(url, { origin: 'http://localhost:' + port })
  }
}
function make() {
  const n = new Room({
    notify() {},
    assign() {},
    race(at) {
      n.raceAt = at
    },
  })
  connections.push(n)
  return n
}
try {
  await once(server.stdout, 'data')
  for (const protocol of ['http:', 'file:']) {
    globalThis.location.protocol = protocol
    const h = make()
    await h.start()
    for (let i = 1; i <= 3; i++) await make().start(h.code)
    await assert.rejects(make().start(h.code), /occupied/)
    const users = connections.slice(0, 4)
    assert.deepEqual(
      users.map((n) => n.slot),
      [0, 1, 2, 3],
    )
    const pose = (i) => ({
      x: 20,
      y: i * 38,
      z: 4,
      face: 1,
      bag: 25,
      tank: 0,
      alt: i * 171,
      tool: 3,
      pack: 5,
      rocket: i,
      dim: 0,
      swing: 0,
      bots: [[7, 3, 5, 6, true]],
      flight: { height: i * 38, x: 20, z: 4 },
    })
    for (const n of users) n.tick(0.06, pose(n.slot))
    await wait(130)
    h.tick(0.06, pose(0))
    h.race()
    await wait(130)
    for (const n of users) {
      assert.equal(n.peers.size, 3)
      assert.equal(n.raceAt, h.raceAt)
      for (const u of n.peers.values()) assert.deepEqual(u.pose, pose(u.slot))
    }
    h.leave()
    await wait(140)
    assert(users.every((u) => !u.code && u.host))
    console.log(protocol, '4 individual pilots, shared race countdown, capacity limit and disconnect passed')
    connections.length = 0
  }
} finally {
  for (const n of connections) n.leave()
  server.kill()
}
