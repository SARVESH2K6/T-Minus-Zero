const http = require('node:http'),
  os = require('node:os'),
  fs = require('node:fs'),
  path = require('node:path')
const { WebSocketServer } = require('ws')
const html = fs.readFileSync(path.join(__dirname, 'index.html'))
const server = http.createServer((req, res) => {
  if (req.url !== '/' && req.url !== '/index.html') {
    res.writeHead(404)
    return res.end()
  }
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
  res.end(html)
})
const ws = new WebSocketServer({ server, maxPayload: 32768 })
ws.on('connection', (client, req) => {
  if (
    !/^\/room\/[A-Z0-9]{6}$/.test(req.url) ||
    !['http://' + req.headers.host, 'https://' + req.headers.host].includes(req.headers.origin)
  )
    return client.close()
  client.room = req.url
  client.on('error', () => client.terminate())
  client.on('message', (data) => {
    try {
      JSON.parse(data.toString())
    } catch {
      return
    }
    for (const peer of ws.clients)
      if (
        peer !== client &&
        peer.room === client.room &&
        peer.readyState === 1 &&
        peer.bufferedAmount < 131072
      )
        peer.send(data.toString())
  })
})
const port = Number(process.env.PORT) || 8477
server.listen(port, '0.0.0.0', () => {
  console.log('T Minus Zero • Keep this window open during play.')
  console.log('This computer: http://localhost:' + port)
  for (const group of Object.values(os.networkInterfaces()))
    for (const x of group)
      if (x.family === 'IPv4' && !x.internal) console.log('Local network: http://' + x.address + ':' + port)
})
