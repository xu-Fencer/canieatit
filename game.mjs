import { randomInt } from 'node:crypto'
import { nicknames } from './public/presets.js'

import { allPacks, packs as catalog, livesPerGame } from './public/packs.js'

const MAX_SEATS = 4
const COOLDOWN_MS = 15_000
const ROUND_GUARD_MS = 3_000

function send(ws, value) {
  if (ws?.readyState !== 1) return
  if (ws.bufferedAmount > 256 * 1024) return ws.terminate()
  ws.send(JSON.stringify(value))
}
export function fail(ws, message) { send(ws, { type: 'error', message }) }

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

// Both transports use the same room objects, message protocol and per-seat views.
// Each runtime owns its sockets and decides how to schedule disconnected seats.
export function createGame({ db, cooldownMs = COOLDOWN_MS, onResume = () => {} }) {
  const rooms = new Map()
  const active = new Map()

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
      onResume(player)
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
    if (!player || player.ws !== ws) return
    player.ws = null
    try { db.touch(player.id) } catch (err) { console.error('Could not persist last seen time', err) }
    if (!player.room) {
      active.delete(player.id)
      return
    }
    const room = player.room
    removeVote(room, player.seat)
    broadcast(room)
    return player
  }

  function expire(player) {
    if (player.ws || !player.room || active.get(player.id) !== player) return
    active.delete(player.id)
    leave(player)
  }

  return { rooms, active, handle, disconnect, expire }
}
