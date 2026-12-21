import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { DatabaseSync } from 'node:sqlite'
import { pathToFileURL } from 'node:url'
import { WebSocket, WebSocketServer } from 'ws'
import { createGame, fail } from './game.mjs'
import { createRecords } from './records.mjs'
export { deal } from './game.mjs'

const DEFAULT_ORIGIN = 'https://hhh.cloudcold.top'
const types = {
  html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml',
  png: 'image/png', webp: 'image/webp', ico: 'image/x-icon', woff2: 'font/woff2', ttf: 'font/ttf'
}

async function serve(req, res) {
  const route = req.url.split('?')[0]
  if (!['GET', 'HEAD'].includes(req.method)) return res.writeHead(405).end()
  if (route === '/health') return res.writeHead(200, { 'Content-Type': 'text/plain' }).end('ok\n')
  const path = route === '/' ? '/index.html' : route
  const mime = types[path.split('.').pop()]
  if (typeof mime !== 'string' || !/^\/(?:[\w-]+\/)*[\w-]+\.[a-z0-9]+$/.test(path)) return res.writeHead(404).end()
  try {
    const data = await readFile(new URL('./public' + path, import.meta.url))
    res.writeHead(200, {
      'Content-Type': mime + (mime.startsWith('text/') ? '; charset=utf-8' : ''),
      'Content-Length': data.length, 'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer'
    }).end(data)
  } catch {
    res.writeHead(404).end()
  }
}

function records(file) {
  const db = new DatabaseSync(file)
  db.exec(`
    PRAGMA foreign_keys = ON;
    PRAGMA journal_mode = WAL;
    PRAGMA busy_timeout = 3000;
  `)
  function transaction(fn) {
    db.exec('BEGIN IMMEDIATE')
    try {
      fn()
      db.exec('COMMIT')
    } catch (error) {
      db.exec('ROLLBACK')
      throw error
    }
  }
  return { ...createRecords(db, transaction), close: () => db.close() }
}

// Match the browser's Origin, including a non-default port. A subdirectory
// belongs in the reverse proxy configuration, not in this value.
function parseOrigin(value) {
  if (!/^https?:\/\/[^\s/?#@*\\]+\/?$/i.test(value) || !URL.canParse(value)) {
    throw new Error('PUBLIC_ORIGIN must be an HTTP(S) origin such as https://play.example.com')
  }
  return new URL(value).origin
}

function allowedOrigin(origin, production, publicOrigin) {
  return origin === publicOrigin ||
    (!production && (!origin || /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(origin)))
}

export function createTableServer({
  production = process.env.NODE_ENV === 'production',
  publicOrigin = process.env.PUBLIC_ORIGIN ?? DEFAULT_ORIGIN,
  dbPath = process.env.DB_PATH || 'canieatit.sqlite',
  graceMs = 180_000,
  cooldownMs
} = {}) {
  const browserOrigin = parseOrigin(publicOrigin)
  const server = createServer(serve)
  const wss = new WebSocketServer({ noServer: true, maxPayload: 2048, perMessageDeflate: false })
  const db = records(dbPath)
  const game = createGame({ db, cooldownMs, onResume: player => clearTimeout(player.timer) })
  const limits = new Map()
  let closing = false

  function disconnect(ws) {
    if (closing) return
    const player = game.disconnect(ws)
    if (player) player.timer = setTimeout(() => game.expire(player), graceMs)
  }

  function budgetFor(ip) {
    let budget = limits.get(ip)
    if (!budget || budget.end <= Date.now()) {
      budget = { end: Date.now() + 60_000, connections: 0, rooms: 0 }
      limits.set(ip, budget)
    }
    return budget
  }

  server.on('upgrade', (req, socket, head) => {
    if (closing || req.url !== '/ws' || !allowedOrigin(req.headers.origin, production, browserOrigin)) {
      return socket.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n')
    }
    const ip = req.headers['x-real-ip'] || req.socket.remoteAddress
    if (wss.clients.size >= 200 || (production && ++budgetFor(ip).connections > 120)) {
      return socket.end('HTTP/1.1 429 Too Many Requests\r\nConnection: close\r\n\r\n')
    }
    wss.handleUpgrade(req, socket, head, ws => {
      let actions = 0, resetAt = 0
      ws.alive = true
      ws.helloDeadline = Date.now() + 10_000
      ws.on('pong', () => { ws.alive = true })
      ws.on('error', () => ws.terminate())
      ws.on('close', () => disconnect(ws))
      ws.on('message', (data, binary) => {
        if (closing || binary || ws.readyState !== WebSocket.OPEN) return
        if (Date.now() >= resetAt) {
          resetAt = Date.now() + 1000
          actions = 0
        }
        if (++actions > 32) return ws.close(4008, 'slow down')
        let msg
        try { msg = JSON.parse(data.toString()) } catch { return fail(ws, '指令格式有误') }
        if (production && ['create', 'join'].includes(msg?.type) &&
            ++budgetFor(ip).rooms > 60) return fail(ws, '操作太频繁，请稍后再试')
        try { game.handle(ws, msg) } catch (err) {
          console.error('Table action failed', err)
          fail(ws, '这次操作没有成功，请稍后再试')
        }
      })
    })
  })

  const heartbeat = setInterval(() => {
    for (const ws of wss.clients) {
      if (!ws.alive || (!ws.player && Date.now() >= ws.helloDeadline)) ws.terminate()
      else {
        ws.alive = false
        ws.ping()
      }
    }
    for (const [ip, budget] of limits) if (Date.now() >= budget.end) limits.delete(ip)
  }, 25_000)
  function close(done) {
    closing = true
    clearInterval(heartbeat)
    for (const p of game.active.values()) clearTimeout(p.timer)
    for (const ws of wss.clients) ws.terminate()
    wss.close()
    db.close()
    server.close(done)
  }
  return { server, close }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const app = createTableServer()
  const port = Number(process.env.PORT || 3987)
  app.server.listen(port, '127.0.0.1', () => console.log('Can I Eat It listening on port', port))
  process.once('SIGTERM', () => app.close())
  process.once('SIGINT', () => app.close())
}
