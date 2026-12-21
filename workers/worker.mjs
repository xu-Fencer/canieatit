import { DurableObject } from 'cloudflare:workers'
import { createGame, fail } from '../game.mjs'
import { createRecords } from '../records.mjs'

const GRACE_MS = 180_000
const HELLO_MS = 10_000
const encoder = new TextEncoder()

// Workers Static Assets serves the versioned public files before this handler.
export default {
  fetch(request, env) {
    const url = new URL(request.url)
    if (request.method !== 'GET' && request.method !== 'HEAD') return new Response(null, { status: 405 })
    if (url.pathname === '/health') {
      return new Response('ok\n', { headers: { 'Cache-Control': 'no-store' } })
    }
    if (url.pathname !== '/ws') return new Response(null, { status: 404 })
    if (request.headers.get('Upgrade')?.toLowerCase() !== 'websocket') {
      return new Response('Expected WebSocket', { status: 426 })
    }
    if (request.headers.get('Origin') !== url.origin) return new Response(null, { status: 403 })

    // A single coordinator enforces the original global 100-player limit,
    // identity takeover, unique room codes and cross-room history.
    return env.LOBBY.getByName('lobby').fetch(request)
  },
}

// The game issues synchronous SQLite queries on both runtimes. The Durable
// Object wraps the entire message (including its room snapshot) in one commit.
function storageRecords(sql) {
  return createRecords({
    exec: query => sql.exec(query),
    prepare(query) {
      return {
        get: (...args) => sql.exec(query, ...args).toArray()[0],
        all: (...args) => sql.exec(query, ...args).toArray(),
        run: (...args) => sql.exec(query, ...args),
      }
    }
  }, fn => fn())
}

function snapshot(room) {
  const { host, players, ...state } = room
  return JSON.stringify({
    ...state, host: host.id,
    players: players.map(({ room, ws, missed, ...seat }) => ({ ...seat, missed: [...missed] }))
  })
}

function restoreRoom(data, game) {
  const room = JSON.parse(data)
  for (const p of room.players) {
    p.room = room
    p.missed = new Set(p.missed)
    game.active.set(p.id, p)
  }
  room.host = room.players.find(p => p.id === room.host)
  game.rooms.set(room.code, room)
}

// Only a connection's identity and handshake metadata belong in an attachment.
// Store the deck, answers and votes once per room, never once per WebSocket.
class Peer {
  constructor(socket, meta) {
    this.socket = socket
    this.meta = meta
    this.actions = 0
    this.resetAt = 0
  }
  get readyState() { return this.socket.readyState }
  get bufferedAmount() { return this.socket.bufferedAmount }
  terminate() { this.close(1013, 'slow connection') }
  send(text) { this.socket.send(text) }
  close(code, reason) {
    this.socket.serializeAttachment(null)
    this.socket.close(code, reason)
  }
}

export class GameLobby extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env)
    this.peers = new Map()
    this.budgets = new Map()
    this.saved = new Map()
    this.sql = ctx.storage.sql
    this.db = storageRecords(this.sql)
    this.game = createGame({ db: this.db, onResume: p => { delete p.until } })
    this.sql.exec('CREATE TABLE IF NOT EXISTS live_rooms(code TEXT PRIMARY KEY, data TEXT NOT NULL)')
    for (const { code, data } of this.sql.exec('SELECT code, data FROM live_rooms')) {
      restoreRoom(data, this.game)
      this.saved.set(code, data)
    }

    for (const socket of ctx.getWebSockets()) {
      const meta = socket.deserializeAttachment()
      if (!meta || socket.readyState !== WebSocket.OPEN) continue
      const peer = new Peer(socket, meta)
      this.peers.set(socket, peer)
      if (!meta.id) continue
      const p = this.game.active.get(meta.id) ??
        { id: meta.id, profile: this.db.profileFor(meta.id), room: null }
      this.game.active.set(p.id, p)
      peer.player = p
      p.ws = peer
    }

    ctx.blockConcurrencyWhile(async () => {
      this.nextAlarm = await ctx.storage.getAlarm()
      // A deployment may have dropped a socket before its close event arrived.
      for (const p of this.game.active.values()) {
        if (!p.ws && !p.until) {
          const missing = { player: p }
          p.ws = missing
          this.detach(missing)
        }
      }
      // An alarm can be the event that woke us. Let its handler perform the
      // cleanup instead of cancelling that pending event in the constructor.
      if (this.nextAlarm !== null && this.nextAlarm <= Date.now()) return
      this.sweep()
      await this.schedule()
    })
  }

  save(room) {
    if (!room) return
    if (!room.players.length) {
      this.sql.exec('DELETE FROM live_rooms WHERE code=?', room.code)
      this.saved.delete(room.code)
      return
    }
    const data = snapshot(room)
    if (this.saved.get(room.code) === data) return
    this.sql.exec('INSERT OR REPLACE INTO live_rooms VALUES (?, ?)', room.code, data)
    this.saved.set(room.code, data)
  }

  budget(ip) {
    const now = Date.now()
    for (const [key, b] of this.budgets) if (b.end <= now) this.budgets.delete(key)
    if (!this.budgets.has(ip)) this.budgets.set(ip, { end: now + 60_000, connections: 0, rooms: 0 })
    return this.budgets.get(ip)
  }

  async fetch(request) {
    const ip = request.headers.get('CF-Connecting-IP') || 'local'
    if (this.peers.size >= 200 || ++this.budget(ip).connections > 120) {
      return new Response(null, { status: 429 })
    }
    const [client, socket] = Object.values(new WebSocketPair())
    const meta = { ip, helloBy: Date.now() + HELLO_MS }
    this.ctx.acceptWebSocket(socket)
    socket.serializeAttachment(meta)
    this.peers.set(socket, new Peer(socket, meta))
    await this.schedule()
    return new Response(null, { status: 101, webSocket: client })
  }

  async webSocketMessage(socket, data) {
    const peer = this.peers.get(socket)
    if (!peer || peer.readyState !== WebSocket.OPEN) return
    if (typeof data !== 'string') return peer.close(1003, 'text only')
    if (data.length > 2048 || encoder.encode(data).length > 2048) return peer.close(1009, 'too large')
    const now = Date.now()
    if (now >= peer.resetAt) {
      peer.resetAt = now + 1000
      peer.actions = 0
    }
    if (++peer.actions > 32) return peer.close(4008, 'slow down')
    if (!peer.player && now >= peer.meta.helloBy) return peer.close(4008, 'hello timeout')
    let msg
    try { msg = JSON.parse(data) } catch { return fail(peer, '指令格式有误') }
    if (['create', 'join'].includes(msg?.type) && ++this.budget(peer.meta.ip).rooms > 60) {
      return fail(peer, '操作太频繁，请稍后再试')
    }
    this.ctx.storage.transactionSync(() => {
      this.sweep()
      const before = peer.player?.room
      this.game.handle(peer, msg)
      this.save(before || peer.player?.room)
    })
    if (!peer.meta.id && peer.player) {
      peer.meta = { ip: peer.meta.ip, id: peer.player.id }
      socket.serializeAttachment(peer.meta)
    }
    await this.schedule()
  }

  detach(peer) {
    const p = this.game.disconnect(peer)
    if (p) {
      p.until = Date.now() + GRACE_MS
      this.save(p.room)
    }
  }

  async webSocketClose(socket) {
    const peer = this.peers.get(socket)
    // A client can close without a status. Echoing the synthetic 1005/1006
    // codes is invalid and would skip the alarm that releases its seat.
    if (socket.readyState === WebSocket.CLOSING) socket.close(1000)
    if (!peer) return
    this.peers.delete(socket)
    this.detach(peer)
    await this.schedule()
  }

  webSocketError(socket) {
    return this.webSocketClose(socket)
  }

  sweep() {
    const now = Date.now()
    for (const [socket, peer] of this.peers) {
      if (!peer.player && peer.meta.helloBy <= now) {
        this.peers.delete(socket)
        peer.close(4008, 'hello timeout')
      }
    }
    for (const p of this.game.active.values()) {
      if (p.ws || p.until > now) continue
      const room = p.room
      this.game.expire(p)
      this.save(room)
    }
  }

  // One persistent alarm covers all handshakes and reserved seats. No polling
  // or per-seat timers keep the object running while a table is thinking.
  schedule() {
    let at = Infinity
    for (const p of this.game.active.values()) if (!p.ws) at = Math.min(at, p.until)
    for (const peer of this.peers.values()) if (!peer.player) at = Math.min(at, peer.meta.helloBy)
    const next = Number.isFinite(at) ? at : null
    if (next === this.nextAlarm) return
    this.nextAlarm = next
    return next ? this.ctx.storage.setAlarm(next) : this.ctx.storage.deleteAlarm()
  }

  async alarm() {
    this.nextAlarm = null
    this.sweep()
    await this.schedule()
  }
}
