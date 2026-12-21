import { createServer } from 'node:http'
import { randomInt } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { DatabaseSync } from 'node:sqlite'
import { pathToFileURL } from 'node:url'
import { WebSocket, WebSocketServer } from 'ws'
import { nicknames } from './public/presets.js'

import { allPacks, packs as catalog, livesPerGame } from './public/packs.js'

const MAX_PLAYERS = 100
const MAX_SEATS = 4
const COOLDOWN_MS = 15_000
const ROUND_GUARD_MS = 3_000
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

// Membership rows keep a match available to everyone else after an old
// player is evicted. Their identifier is cleared by the foreign key.
function records(file) {
  const db = new DatabaseSync(file)
  db.exec(`
    PRAGMA foreign_keys = ON;
    PRAGMA journal_mode = WAL;
    PRAGMA busy_timeout = 3000;
    CREATE TABLE IF NOT EXISTS players (
      id TEXT PRIMARY KEY, name TEXT NOT NULL, avatar INTEGER NOT NULL, last_seen INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS matches (
      id INTEGER PRIMARY KEY, time INTEGER NOT NULL, code TEXT NOT NULL, mode TEXT NOT NULL,
      count INTEGER NOT NULL, packs TEXT NOT NULL, rounds INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS results (
      match INTEGER NOT NULL REFERENCES matches ON DELETE CASCADE,
      player TEXT REFERENCES players ON DELETE SET NULL, seat INTEGER NOT NULL,
      card INTEGER NOT NULL, won INTEGER NOT NULL,
      PRIMARY KEY (match, seat)
    );
    CREATE INDEX IF NOT EXISTS player_history ON results (player, match DESC);
  `)
  const find = db.prepare('SELECT name, avatar FROM players WHERE id = ?')
  const update = db.prepare('UPDATE players SET name=?, avatar=?, last_seen=? WHERE id=?')
  const seen = db.prepare('UPDATE players SET last_seen=? WHERE id=?')
  const add = db.prepare('INSERT INTO players VALUES (?, ?, ?, ?)')
  const oldest = db.prepare('SELECT id FROM players ORDER BY last_seen, rowid')
  const forget = db.prepare('DELETE FROM players WHERE id = ?')
  const clean = db.prepare('DELETE FROM matches WHERE NOT EXISTS (SELECT 1 FROM results WHERE match = matches.id AND player IS NOT NULL)')
  const totals = db.prepare('SELECT count(*) AS games, coalesce(sum(won), 0) AS wins FROM results WHERE player=?')
  const match = db.prepare('INSERT INTO matches (time,code,mode,count,packs,rounds) VALUES (?,?,?,?,?,?)')
  const result = db.prepare('INSERT INTO results VALUES (?,?,?,?,?)')
  const history = db.prepare(`
    SELECT m.time, m.mode, m.count, CASE WHEN v.seat IS NOT NULL THEN coalesce(w.name, '匿名玩家') END AS winner, r.won, r.card
    FROM results r JOIN matches m ON r.match = m.id
    LEFT JOIN results v ON v.match = r.match AND v.won = 1
    LEFT JOIN players w ON w.id = v.player
    WHERE r.player = ? ORDER BY r.match DESC LIMIT 100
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
  return {
    load({ id, name, avatar }, active) {
      const profile = find.get(id)
      if (profile) {
        seen.run(Date.now(), id)
        return { ...profile, ...totals.get(id) }
      }
      const all = oldest.all()
      const victim = all.find(row => !active.has(row.id))
      if (all.length >= MAX_PLAYERS && !victim) return null
      transaction(() => {
        if (all.length >= MAX_PLAYERS) {
          forget.run(victim.id)
          clean.run()
        }
        add.run(id, name, avatar, Date.now())
      })
      return { name, avatar, wins: 0, games: 0 }
    },
    edit: (id, name, avatar) => update.run(name, avatar, Date.now(), id),
    touch: id => seen.run(Date.now(), id),
    history: id => history.all(id).map(row => ({ ...row, won: Boolean(row.won) })),
    finish(room, winner) {
      transaction(() => {
        const id = match.run(Date.now(), room.code, room.mode, room.players.length, room.packs.join(','), room.round).lastInsertRowid
        for (const p of room.players) result.run(id, p.id, p.seat, p.card, Number(p === winner))
      })
    },
    close: () => db.close()
  }
}

function send(ws, value) {
  if (ws?.readyState !== WebSocket.OPEN) return
  if (ws.bufferedAmount > 256 * 1024) return ws.terminate()
  ws.send(JSON.stringify(value))
}
function fail(ws, message) { send(ws, { type: 'error', message }) }

function shuffle(cards) {
  for (let i = cards.length - 1; i > 0; --i) {
    const j = randomInt(i + 1)
    ;[cards[i], cards[j]] = [cards[j], cards[i]]
  }
  return cards
}

export function deal(packs, mix = shuffle) {
  // Shuffle once across all selected cards so each card has the same chance.
  const pool = packs.flatMap(id => {
    const { start, size } = catalog[id]
    return Array.from({ length: size }, (_, i) => start + i)
  })
  return mix(pool).slice(0, 24)
}

function validProfile({ name, avatar }) {
  return nicknames.includes(name) && Number.isInteger(avatar) && avatar >= 0 && avatar < 12
}
function validMode(mode) {
  return mode === 'free' || mode === 'turn'
}
function validSettings({ mode, packs }) {
  return validMode(mode) && Array.isArray(packs) &&
    packs.length > 0 && packs.length <= catalog.length && new Set(packs).size === packs.length &&
    packs.every(n => allPacks.includes(n))
}

function currentPlayer(room) {
  return room.players[(room.round - 1) % room.players.length]
}

// Keep the original round numbers so rewinding never resets a missed attempt.
function availableRound(room, dir) {
  for (let step = 1; step <= room.players.length; step++) {
    const n = room.round + dir * step
    if (n < 1) return null
    if (room.players[(n - 1) % room.players.length].lives > 0) return n
  }
  return null
}

// Serialize from the viewer's perspective only. Browser IDs never leave
// the server and nobody receives their own secret until a win is final.
function state(viewer) {
  const { ws, room, profile } = viewer
  if (!ws) return
  const value = { type: 'state', me: profile, room: null }
  if (room) {
    const { code, phase, mode, packs, deck, game, round, revision, votes, winner } = room
    const players = room.players.map(p => ({
      seat: p.seat, name: p.profile.name, avatar: p.profile.avatar, online: !!p.ws, wins: p.wins, lives: p.lives,
      card: phase === 'end' || p !== viewer ? p.card : null
    })).concat(room.departed).sort((a, b) => a.seat - b.seat)
    value.room = {
      code, phase, mode, packs, deck, game, round, revision, votes, winner, players,
      voteDelay: Math.max(0, room.voteAfter - Date.now()),
      host: room.host.seat, self: viewer.seat, turn: currentPlayer(room).seat, canRewind: availableRound(room, -1) !== null,
      cooldown: Math.max(0, viewer.cooldown - Date.now()), locked: mode === 'turn' && viewer.missed.has(round)
    }
  }
  send(ws, value)
}

function broadcast(room) {
  for (const player of room.players) state(player)
}

function clearVotes(room) { room.votes = { prev: [], next: [] } }

function removeVote(room, seat) {
  for (const side of ['prev', 'next']) room.votes[side] = room.votes[side].filter(n => n !== seat)
}

function reset(room, play) {
  room.phase = play ? 'play' : 'lobby'
  room.revision++
  room.winner = null
  room.departed = []
  room.round = 1
  room.voteAfter = 0
  clearVotes(room)
  room.deck = play ? deal(room.packs) : []
  if (play) room.game++
  // Shuffle a second copy independently. Taking secrets straight from
  // the visible candidate list would reveal them by their positions.
  const secrets = shuffle([...room.deck])
  for (const p of room.players) {
    p.lives = livesPerGame
    p.card = secrets.pop() ?? null
    p.missed.clear()
    p.cooldown = 0
  }
}

function sit(player, room) {
  let seat = 0
  while (room.players.some(p => p.seat === seat)) seat++
  Object.assign(player, { room, seat, wins: 0, lives: livesPerGame, card: null, missed: new Set(), cooldown: 0 })
  room.players.push(player)
  room.players.sort((a, b) => a.seat - b.seat)
  broadcast(room)
}

function vote(room, player, dir) {
  if (room.mode !== 'turn' || ![1, -1].includes(dir)) return fail(player.ws, '自由模式无需投票')
  // Late taps can already carry the new revision. Never queue them for the next round.
  if (Date.now() < room.voteAfter) return
  const destination = availableRound(room, dir)
  if (destination === null) return fail(player.ws, '没有可返回的轮次')
  const key = dir === 1 ? 'next' : 'prev'
  if (room.votes[key].includes(player.seat)) return state(player)
  removeVote(room, player.seat)
  room.votes[key].push(player.seat)
  if (room.votes[key].length >= 2) {
    room.round = destination
    room.voteAfter = Date.now() + ROUND_GUARD_MS
    room.revision++
    clearVotes(room)
  }
  broadcast(room)
}

function guess(room, player, card, db, cooldownMs) {
  if (player.lives === 0) return fail(player.ws, '本局猜牌机会已用完')
  if (!room.deck.includes(card)) return fail(player.ws, '请选择本局的牌')
  if (room.mode === 'turn') {
    if (currentPlayer(room) !== player) return fail(player.ws, '还没轮到你猜')
    if (player.missed.has(room.round)) return fail(player.ws, '本轮已经猜过了')
  }
  if (player.cooldown > Date.now()) return fail(player.ws, '稍等一下再猜')
  const correct = player.card === card
  const draw = !correct && player.lives === 1 && room.players.every(p => p === player || !p.lives)
  // Persist the final result before the reveal. A simultaneous guess cannot
  // produce another result, and a failed write cannot consume the final star.
  if (correct || draw) db.finish(room, correct ? player : null)
  if (!correct) {
    player.lives--
    if (room.mode === 'turn') player.missed.add(room.round)
    if (player.lives) player.cooldown = Date.now() + cooldownMs
    send(player.ws, { type: 'wrong', card, lives: player.lives })
    if (!draw) return broadcast(room)
  }
  room.phase = 'end'
  room.winner = correct ? player.seat : null
  room.revision++
  clearVotes(room)
  if (correct) {
    player.wins++
    player.profile.wins++
  }
  for (const p of room.players) {
    p.profile.games++
    p.cooldown = 0
    p.missed.clear()
  }
  broadcast(room)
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
  cooldownMs = COOLDOWN_MS
} = {}) {
  const browserOrigin = parseOrigin(publicOrigin)
  const server = createServer(serve)
  const wss = new WebSocketServer({ noServer: true, maxPayload: 2048, perMessageDeflate: false })
  const db = records(dbPath)
  const rooms = new Map()
  const active = new Map()
  const limits = new Map()
  let closing = false

  function leave(player) {
    const room = player.room
    room.players.splice(room.players.indexOf(player), 1)
    player.room = null
    if (player.ws) state(player)
    if (!room.players.length) return rooms.delete(room.code)
    if (room.host === player) room.host = room.players.find(p => p.ws) || room.players[0]
    if (room.phase === 'end') {
      // A quick exit must not take the reveal away from the other phones.
      room.departed.push({
        seat: player.seat, name: player.profile.name, avatar: player.profile.avatar,
        wins: player.wins, lives: player.lives, card: player.card, online: false, left: true
      })
      return broadcast(room)
    }
    if (room.phase === 'play') {
      room.game--
    }
    reset(room, false)
    broadcast(room)
  }

  function hello(ws, msg) {
    if (msg.type !== 'hello' || typeof msg.id !== 'string' ||
        !/^[a-f\d]{8}-[a-f\d]{4}-4[a-f\d]{3}-[89ab][a-f\d]{3}-[a-f\d]{12}$/.test(msg.id) ||
        !validProfile(msg)) return fail(ws, '本机资料无效，请刷新重试')
    const id = msg.id
    let player = active.get(id)
    if (player) {
      clearTimeout(player.timer)
      if (player.ws) player.ws.close(4001, 'replaced')
      db.touch(id)
    } else {
      const profile = db.load(msg, active)
      if (!profile) {
        fail(ws, '当前在线人数已达上限，请稍后再试')
        return ws.close(4003, 'full')
      }
      player = { id, profile, room: null }
      active.set(id, player)
    }
    player.ws = ws
    ws.player = player
    if (player.room) broadcast(player.room)
    else state(player)
  }

  function handle(ws, msg) {
    if (msg === null || typeof msg !== 'object' || Array.isArray(msg)) return
    const player = ws.player
    if (!player) return hello(ws, msg)
    if (player.ws !== ws) return
    const { type } = msg
    const { room } = player
    if (type === 'history') return send(ws, { type: 'history', items: db.history(player.id) })
    if (type === 'profile') {
      if (!validProfile(msg)) return fail(ws, '请选择已有的头像和昵称')
      db.edit(player.id, msg.name, msg.avatar)
      Object.assign(player.profile, { name: msg.name, avatar: msg.avatar })
      return room ? broadcast(room) : state(player)
    }
    if (!room) {
      if (type === 'create') {
        let code
        do { code = String(randomInt(1000, 10000)) } while (rooms.has(code))
        const next = { code, players: [], host: player, mode: 'free', packs: [...allPacks], revision: 0, game: 0 }
        reset(next, false)
        rooms.set(code, next)
        return sit(player, next)
      }
      if (type === 'join') {
        const next = rooms.get(msg.code)
        if (!next) return fail(ws, '找不到这个房间，请核对房间号')
        if (next.phase !== 'lobby') return fail(ws, '游戏进行中，请等待房主返回大厅')
        if (next.players.length >= MAX_SEATS) return fail(ws, '房间已满')
        return sit(player, next)
      }
      return state(player)
    }
    if (type === 'leave') return leave(player)
    const host = room.host === player
    const online = room.players.every(p => p.ws)
    if (type === 'seat' && room.phase === 'lobby') {
      const { seat } = msg
      if (!Number.isInteger(seat) || seat < 0 || seat >= MAX_SEATS) return fail(ws, '座位无效')
      const other = room.players.find(p => p.seat === seat && p !== player)
      if (other && !host) return fail(ws, '这个位置已经有人啦')
      if (other) other.seat = player.seat
      player.seat = seat
      room.players.sort((a, b) => a.seat - b.seat)
      return broadcast(room)
    }
    if (['settings', 'mode', 'start', 'lobby'].includes(type) && !host) return fail(ws, '仅房主可以操作')
    if (type === 'settings' && room.phase === 'lobby') {
      if (!validSettings(msg)) return fail(ws, '请选择模式和至少一个牌组')
      room.packs = msg.packs.slice().sort()
      room.mode = msg.mode
      return broadcast(room)
    }
    if (type === 'lobby' && room.phase === 'end') {
      reset(room, false)
      return broadcast(room)
    }
    // A player can still withdraw their own vote while a peer reconnects.
    if (type === 'cancelVote') {
      if (room.phase !== 'play' || msg.revision !== room.revision) return state(player)
      removeVote(room, player.seat)
      return broadcast(room)
    }
    if (!online) return fail(ws, '有人暂时掉线，请等待重连')
    if (type === 'start' && room.phase !== 'play') {
      if (room.departed.length) return fail(ws, '有人已离开，请先返回房间')
      if (room.players.length < 2) return fail(ws, '至少需要两人才能开局')
      reset(room, true)
      return broadcast(room)
    }
    if (room.phase !== 'play' || msg.revision !== room.revision) return state(player)
    if (type === 'mode') {
      if (!validMode(msg.mode)) return fail(ws, '请选择游戏模式')
      if (room.mode === msg.mode) return state(player)
      room.mode = msg.mode
      // Resume the same turn unless that seat ran out of hearts in free play.
      if (room.mode === 'turn' && !currentPlayer(room).lives) {
        room.round = availableRound(room, 1) ?? room.round
      }
      room.revision++
      clearVotes(room)
      return broadcast(room)
    }
    if (type === 'guess') return guess(room, player, msg.card, db, cooldownMs)
    if (type === 'vote') return vote(room, player, msg.dir)
    return fail(ws, '当前无法执行此操作')
  }

  function disconnect(ws) {
    const player = ws.player
    if (closing || !player || player.ws !== ws) return
    player.ws = null
    try { db.touch(player.id) } catch (err) { console.error('Could not persist last seen time', err) }
    if (!player.room) return active.delete(player.id)
    const room = player.room
    removeVote(room, player.seat)
    broadcast(room)
    player.timer = setTimeout(() => {
      if (closing || player.ws) return
      active.delete(player.id)
      leave(player)
    }, graceMs)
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
        try { handle(ws, msg) } catch (err) {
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
    for (const p of active.values()) clearTimeout(p.timer)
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
