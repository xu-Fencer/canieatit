import { test } from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { randomUUID } from 'node:crypto'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { WebSocket } from 'ws'
import { createTableServer, deal } from '../server.mjs'
import { nicknames } from '../public/presets.js'

async function setup(t, options = {}) {
  const app = createTableServer({ dbPath: ':memory:', production: false, ...options })
  app.server.listen(0, '127.0.0.1')
  await once(app.server, 'listening')
  t.after(() => new Promise((resolve) => app.close(resolve)))
  const url = '127.0.0.1:' + app.server.address().port
  let seq = 0
  async function connect(id = randomUUID(), expect = 'state') {
    const ws = new WebSocket('ws://' + url + '/ws')
    await once(ws, 'open')
    const client = {
      id,
      ws,
      messages: [],
      send(type, obj = {}) {
        ws.send(JSON.stringify({ type, ...obj }))
      },
      wait(type = 'state', accept = () => true) {
        return new Promise((resolve, reject) => {
          const timeout = setTimeout(
            () => reject(Error('Expected ' + type + ', received ' + JSON.stringify(client.messages))),
            2000,
          )
          function check() {
            const index = client.messages.findIndex((x) => x.type === type && accept(x))
            if (index < 0) return
            clearTimeout(timeout)
            ws.off('message', check)
            resolve(client.messages.splice(0, index + 1)[index])
          }
          ws.on('message', check)
          check()
        })
      },
      room: async (fn) => (await client.wait('state', (x) => x.room && fn(x.room))).room,
      async close() {
        const done = once(ws, 'close')
        ws.close()
        await done
      },
    }
    ws.on('message', (bytes) => client.messages.push(JSON.parse(bytes.toString())))
    client.send('hello', { id, name: nicknames[seq++ % nicknames.length], avatar: 0 })
    client.initial = await client.wait(expect)
    return client
  }
  async function group(size, packs = [0, 1], mode = 'free') {
    const clients = [await connect()]
    const [a] = clients
    a.send('create')
    const { code } = await a.room((r) => r.phase === 'lobby')
    a.send('settings', { packs, mode })
    for (let i = 1; i < size; i++) {
      const player = await connect()
      player.send('join', { code })
      clients.push(player)
      await player.room((r) => r.players.length === i + 1)
    }
    a.send('start')
    const views = await Promise.all(clients.map((p) => p.room((r) => r.phase === 'play')))
    return { clients, views }
  }
  return { url: 'http://' + url, connect, group }
}

test('production WebSockets accept the configured browser origin with its public port', async (t) => {
  const { url } = await setup(t, { production: true, publicOrigin: 'https://Play.Example.com:8443/' })
  const endpoint = url.replace('http:', 'ws:') + '/ws'
  const client = new WebSocket(endpoint, { origin: 'https://play.example.com:8443' })
  await once(client, 'open')
  client.close()
  await once(client, 'close')
  for (const origin of [undefined, 'https://play.example.com', 'https://hhh.cloudcold.top', 'http://localhost']) {
    const rejected = new WebSocket(endpoint, { origin })
    await assert.rejects(once(rejected, 'open'), /403/)
  }
})

test('invalid public origins fail before starting a server or opening a database', () => {
  for (const publicOrigin of ['', '*', 'wss://play.example.com', 'https://play.example.com/game/']) {
    assert.throws(() => createTableServer({ publicOrigin, dbPath: ':memory:' }), /PUBLIC_ORIGIN/)
  }
})

test('public health and static files, with server files excluded', async (t) => {
  const { url } = await setup(t)
  assert.equal(await (await fetch(url + '/health')).text(), 'ok\n')
  assert.equal((await fetch(url + '/presets.js?v=1')).status, 200)
  assert.equal((await fetch(url + '/server.mjs')).status, 404)
  assert.equal((await fetch(url + '/table.sqlite')).status, 404)
})

test('lobby enforces room size, host settings, public profiles and clockwise seats', async (t) => {
  const { connect } = await setup(t)
  const host = await connect()
  host.send('profile', { name: '自定义', avatar: 0 })
  await host.wait('error')
  host.send('profile', { name: nicknames[10], avatar: 11 })
  assert.equal((await host.wait()).me.name, nicknames[10])
  host.send('create')
  const { code } = await host.room(() => true)
  assert.match(code, /^\d{4}$/)
  host.send('start')
  await host.wait('error')
  host.send('settings', { mode: 'turn', packs: [] })
  await host.wait('error')
  const b = await connect()
  b.send('join', { code })
  await b.room((r) => r.self === 1)
  b.send('seat', { seat: 0 })
  await b.wait('error')
  b.send('seat', { seat: 3 })
  await b.room((r) => r.self === 3)
  host.send('seat', { seat: 3 })
  const swapped = await b.room((r) => r.self === 0 && r.host === 3)
  assert.deepEqual(
    swapped.players.map((p) => p.seat),
    [0, 3],
  )
  b.send('settings', { mode: 'turn', packs: [1] })
  await b.wait('error')
  b.send('start')
  await b.wait('error')
  for (let i = 2; i < 5; i++) {
    const p = await connect()
    p.send('join', { code })
    if (i === 4) await p.wait('error')
    else await p.room((r) => r.players.length === i + 1)
  }
  host.send('leave')
  await b.room((r) => r.players.length === 3 && r.host === 0)
})

test('4-player free play, masked secrets, first correct answer wins once, rematch and retained reveal', async (t) => {
  const { group } = await setup(t)
  const { clients, views } = await group(4)
  const [a, b] = clients,
    [ra, rb] = views
  assert.equal(ra.deck.length, 24)
  assert.equal(new Set(ra.deck).size, 24)
  assert.ok(ra.deck.every((id) => id >= 0 && id < 100))
  const secrets = [rb.players[0].card, ...ra.players.slice(1).map((p) => p.card)]
  assert.equal(new Set(secrets).size, 4)
  for (const [i, view] of views.entries()) {
    assert.deepEqual(ra.deck, view.deck)
    assert.equal(view.players[i].card, null)
    for (const p of clients) assert.ok(!JSON.stringify(view).includes(p.id))
    assert.ok(ra.deck.includes(secrets[i]))
  }
  const { revision } = ra
  a.send('guess', { card: secrets[1], revision })
  assert.equal((await a.wait('wrong')).card, secrets[1])
  assert.ok((await a.room((r) => r.cooldown > 0)).cooldown <= 15000)
  a.send('guess', { card: secrets[0], revision })
  await a.wait('error')
  b.send('guess', { card: secrets[1], revision })
  clients[2].send('guess', { card: secrets[2], revision })
  const end = await a.room((r) => r.phase === 'end')
  assert.deepEqual(
    end.players.map((p) => p.card),
    secrets,
  )
  assert.equal(end.players.filter((p) => p.wins === 1).length, 1)
  for (const [i, p] of clients.entries()) {
    p.send('history')
    const { items } = await p.wait('history')
    assert.equal(items.length, 1)
    assert.equal(items[0].card, secrets[i])
    assert.equal(items[0].won, end.winner === i)
    assert.equal(items[0].count, 4)
  }
  a.send('start')
  const again = await a.room((r) => r.game === 2)
  assert.equal(again.players[end.winner].wins, 1)
  assert.notEqual(again.revision, revision)
  const mine = (await b.room((r) => r.game === 2)).players[0].card
  a.send('guess', { card: mine, revision: again.revision })
  await a.room((r) => r.winner === 0)
  a.send('leave')
  const after = await b.room((r) => r.host === 1 && r.phase === 'end')
  assert.equal(after.players[0].left, true)
  assert.equal(after.players[0].card, mine)
  b.send('lobby')
  await b.room((r) => r.phase === 'lobby' && r.players.length === 3)
})

test('3-player turns require distinct votes, check stale inputs, preserve wrong-guess lock when rewinding', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.now() })
  const { group } = await setup(t)
  const {
    clients: [a, b, c],
    views: [ra, rb],
  } = await group(3, [0], 'turn')
  const { revision } = ra
  assert.ok(ra.deck.every((n) => n < 50))
  b.send('guess', { revision, card: ra.players[1].card })
  await b.wait('error')
  a.send('guess', { revision, card: ra.players[1].card })
  await a.room((r) => r.locked)
  a.send('vote', { revision, dir: -1 })
  await a.wait('error')
  a.send('vote', { revision, dir: 1 })
  await a.room((r) => r.votes.next.length === 1)
  a.send('vote', { revision, dir: 1 })
  assert.deepEqual((await a.wait()).room.votes.next, [0])
  a.send('cancelVote', { revision })
  await a.room((r) => !r.votes.next.length)
  a.send('vote', { revision, dir: 1 })
  b.send('vote', { revision, dir: 1 })
  const next = await c.room((r) => r.turn === 1)
  assert.equal(next.round, 2)
  c.send('vote', { revision, dir: 1 })
  const stale = await c.room((r) => r.round === 2)
  assert.deepEqual(stale.votes.next, [])
  t.mock.timers.tick(3000)
  c.send('vote', { revision: next.revision, dir: 1 })
  c.send('vote', { revision: next.revision, dir: -1 })
  const switched = await c.room((r) => r.votes.prev.includes(2))
  assert.deepEqual(switched.votes.next, [])
  b.send('vote', { revision: next.revision, dir: -1 })
  const back = await a.room((r) => r.revision > next.revision)
  assert.equal(back.turn, 0)
  assert.equal(back.locked, true)
  a.send('guess', { revision: back.revision, card: rb.players[0].card })
  await a.wait('error')
})

test('late votes from two more devices cannot skip a round in either direction', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.now() })
  const { group } = await setup(t)
  const { clients, views } = await group(4, [0], 'turn')
  const [a, b, c, d] = clients
  let { revision } = views[0]
  for (const dir of [1, -1, 1]) {
    a.send('vote', { revision, dir })
    const key = dir === 1 ? 'next' : 'prev'
    await b.room((r) => r.votes[key].includes(0))
    b.send('vote', { revision, dir })
    revision++
    const rounds = await Promise.all(clients.map((p) => p.room((r) => r.revision === revision)))
    for (const round of rounds) {
      assert.equal(round.round, dir === 1 ? 2 : 1)
      assert.equal(round.voteDelay, 3000)
    }
    // These phones already received the updated revision before the last two taps.
    for (const delta of [0, 2999]) {
      t.mock.timers.tick(delta)
      await Promise.all(
        [c, d].map(async (p) => {
          p.send('vote', { revision, dir: 1 })
          p.send('vote', { revision, dir: -1 })
          p.send('history')
          await p.wait('history')
        }),
      )
      // Read fresh state without changing the round or the pending votes.
      a.send('mode', { mode: 'turn', revision })
      const { room } = await a.wait()
      assert.equal(room.revision, revision)
      assert.deepEqual(room.votes, { next: [], prev: [] })
      assert.equal(room.voteDelay, 3000 - delta)
      for (const p of [c, d]) assert.equal(p.messages.length, 0)
    }
    t.mock.timers.tick(1)
  }
})

test('only the initiator can withdraw a pending vote, even while another device reconnects', async (t) => {
  const { group } = await setup(t)
  const {
    clients: [a, b, c],
    views: [initial],
  } = await group(3, [0], 'turn')
  const { revision } = initial
  a.send('vote', { revision, dir: 1 })
  await b.room((r) => r.votes.next.length === 1)
  b.send('cancelVote', { revision })
  assert.deepEqual((await b.wait()).room.votes.next, [0])
  await c.close()
  await a.room((r) => !r.players[2].online)
  a.send('cancelVote', { revision })
  await b.room((r) => r.votes.next.length === 0)
  a.send('cancelVote', { revision })
  assert.deepEqual((await a.wait()).room.votes.next, [])
})

test('only host changes mode in play, preserving the deal, round, cooldown and missed guesses', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.now() })
  const { group } = await setup(t)
  const {
    clients: [host, guest],
    views: [initial],
  } = await group(2, [0], 'turn')
  const { revision } = initial
  guest.send('mode', { mode: 'free', revision })
  assert.match((await guest.wait('error')).message, /房主/)
  host.send('mode', { mode: 'unknown', revision })
  await host.wait('error')
  host.send('vote', { dir: 1, revision })
  await guest.room((r) => r.votes.next.length === 1)
  guest.send('vote', { dir: 1, revision })
  const second = await guest.room((r) => r.round === 2)
  guest.send('guess', { card: second.players[0].card, revision: second.revision })
  const missed = await guest.room((r) => r.locked)
  t.mock.timers.tick(3000)
  guest.send('vote', { dir: -1, revision: second.revision })
  await host.room((r) => r.votes.prev.length === 1)
  host.send('mode', { mode: 'turn', revision: second.revision })
  assert.deepEqual((await host.wait()).room.votes.prev, [1])
  host.send('mode', { mode: 'free', revision: second.revision })
  const free = await guest.room((r) => r.mode === 'free')
  assert.equal(free.revision, second.revision + 1)
  assert.equal(free.game, initial.game)
  assert.equal(free.round, 2)
  assert.deepEqual(free.packs, initial.packs)
  assert.deepEqual(free.deck, initial.deck)
  assert.deepEqual(free.players, missed.players)
  assert.deepEqual(free.votes, { prev: [], next: [] })
  assert.equal(free.locked, false)
  assert.ok(free.cooldown > 0 && free.cooldown <= missed.cooldown)
  guest.send('guess', { card: initial.players[1].card, revision: free.revision })
  assert.match((await guest.wait('error')).message, /稍等/)
  await host.room((r) => r.mode === 'free')
  host.send('mode', { mode: 'turn', revision: second.revision })
  assert.equal((await host.wait()).room.mode, 'free')
  host.send('mode', { mode: 'turn', revision: free.revision })
  const resumed = await guest.room((r) => r.mode === 'turn')
  assert.equal(resumed.round, 2)
  assert.equal(resumed.turn, second.self)
  assert.equal(resumed.locked, true)
  guest.send('vote', { dir: 1, revision: second.revision })
  assert.deepEqual((await guest.wait()).room.votes, { prev: [], next: [] })
})

test('enabling turns skips an exhausted seat and records the finishing mode', async (t) => {
  const { group } = await setup(t, { cooldownMs: 0 })
  const {
    clients: [host, guest],
    views: [initial],
  } = await group(2)
  const { card } = initial.players[1]
  for (const lives of [2, 1, 0]) {
    host.send('guess', { card, revision: initial.revision })
    await guest.room((r) => r.players[0].lives === lives)
  }
  host.send('mode', { mode: 'turn', revision: initial.revision })
  const turn = await guest.room((r) => r.mode === 'turn')
  assert.equal(turn.turn, 1)
  assert.equal(turn.round, 2)
  assert.equal(turn.canRewind, false)
  guest.send('guess', { card, revision: turn.revision })
  await guest.room((r) => r.winner === 1)
  guest.send('history')
  const { items } = await guest.wait('history')
  assert.equal(items.length, 1)
  assert.equal(items[0].mode, 'turn')
})

test('2-player disconnect and reconnect, takeover, timeout cancels without result', async (t) => {
  const { group, connect } = await setup(t, { graceMs: 200 })
  const {
    clients: [a, b],
    views: [ra],
  } = await group(2, [1])
  assert.ok(ra.deck.every((n) => n >= 50))
  await b.close()
  await a.room((r) => !r.players[1].online)
  const resume = await connect(b.id)
  assert.deepEqual(resume.initial.room.deck, ra.deck)
  assert.equal(resume.initial.room.players[1].card, null)
  const replaced = once(resume.ws, 'close')
  const takeover = await connect(b.id)
  assert.equal((await replaced)[0], 4001)
  await takeover.close()
  await a.room((r) => r.phase === 'lobby' && r.players.length === 1)
  a.send('history')
  assert.deepEqual((await a.wait('history')).items, [])
})

test('SQLite persists history and profiles, caps identities at 100 and forgets offline LRU only', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'table-test-'))
  t.after(() => rmSync(dir, { force: true, recursive: true }))
  const dbPath = join(dir, 'table.db')
  const { connect, group } = await setup(t, { dbPath })
  const {
    clients: [a, b],
    views: [ra, rb],
  } = await group(2)
  a.send('guess', { revision: ra.revision, card: rb.players[0].card })
  await a.room((r) => r.phase === 'end')
  a.send('leave')
  await a.wait('state', (s) => !s.room)
  await a.close()
  const again = await connect(a.id)
  assert.equal(again.initial.me.name, nicknames[0])
  assert.equal(again.initial.me.games, 1)
  assert.equal(again.initial.me.wins, 1)
  await again.close()
  const reader = new DatabaseSync(dbPath)
  t.after(() => reader.close())
  const count = () => reader.prepare('SELECT COUNT(*) n FROM players').get().n
  const has = (id) => !!reader.prepare('SELECT 1 FROM players WHERE id=?').get(id)
  for (let n = 0; n < 98; n++) await (await connect()).close()
  assert.equal(count(), 100)
  reader.prepare('UPDATE players SET last_seen=1 WHERE id=?').run(b.id)
  reader.prepare('UPDATE players SET last_seen=2 WHERE id=?').run(a.id)
  await connect()
  assert.equal(count(), 100)
  assert.equal(has(a.id), false)
  assert.equal(has(b.id), true)
  b.send('history')
  const old = (await b.wait('history')).items[0]
  assert.equal(old.winner, '匿名玩家')
  assert.equal(old.card, ra.players[1].card)
  const fresh = await connect(a.id)
  assert.equal(fresh.initial.me.games, 0)
  assert.equal(count(), 100)
})

test('when all 100 profiles are active, a new identity waits until a slot is available', async (t) => {
  const { connect } = await setup(t)
  const online = await Promise.all(Array.from({ length: 100 }, () => connect()))
  const extra = randomUUID()
  const blocked = await connect(extra, 'error')
  assert.match(blocked.initial.message, /上限/)
  await online[50].close()
  const joined = await connect(extra)
  assert.equal(joined.initial.me.games, 0)
  online[48].send('create')
  await online[48].room((r) => r.phase === 'lobby')
})

test('all selected cards enter one shuffle, with no required minimum per theme', () => {
  let calls = 0
  const cards = deal([0, 4], (pool) => {
    calls++
    // One 50-card theme plus one 30-card theme, without any other cards.
    assert.deepEqual(pool, [
      ...Array.from({ length: 50 }, (_, i) => i),
      ...Array.from({ length: 30 }, (_, i) => 160 + i),
    ])
    return pool.reverse()
  })
  assert.equal(calls, 1)
  assert.deepEqual(
    cards,
    Array.from({ length: 24 }, (_, i) => 189 - i),
  )
})

test('default catalog, single-pack and mixed deals with stable card ranges', async (t) => {
  const { group, connect } = await setup(t)
  const { packs, allPacks } = await import('../public/packs.js')
  const a = await connect()
  a.send('create')
  assert.deepEqual((await a.room((r) => r.phase === 'lobby')).packs, allPacks)
  for (const invalid of [[8], [0, 0], ['1'], [2.5], [-1]]) {
    a.send('settings', { mode: 'free', packs: invalid })
    await a.wait('error')
  }
  for (const ids of [...allPacks.map((id) => [id]), allPacks, [6, 1, 5, 7, 2], [0, 1, 2, 4, 6, 5, 7]]) {
    const {
      views: [r],
    } = await group(2, ids)
    assert.equal(new Set(r.deck).size, 24)
    assert.equal(r.deck.length, 24)
    for (const card of r.deck) {
      assert.ok(ids.some((id) => card >= packs[id].start && card < packs[id].start + packs[id].size))
    }
  }
})

test('wrong guesses cost one public heart, reconnect cannot reset, no fourth guess, draw and rematch', async (t) => {
  const { group, connect } = await setup(t, { cooldownMs: 0 })
  const {
    clients: [a, b],
    views: [ra, rb],
  } = await group(2, [4, 5])
  const { revision } = ra
  const wrong = ra.players[1].card
  const mine = rb.players[0].card
  assert.deepEqual(
    ra.players.map((p) => p.lives),
    [3, 3],
  )
  a.send('guess', { revision, card: -1 })
  await a.wait('error')
  a.send('guess', { revision, card: wrong })
  const two = await b.room((r) => r.players[0].lives === 2)
  assert.equal(two.players[1].card, null)
  await a.close()
  const rejoined = await connect(a.id)
  assert.equal(rejoined.initial.room.players[0].lives, 2)
  for (const n of [1, 0]) {
    rejoined.send('guess', { revision, card: wrong })
    await b.room((r) => r.players[0].lives === n)
  }
  rejoined.send('guess', { revision, card: mine })
  assert.match((await rejoined.wait('error')).message, /用完/)
  for (let j = 0; j < 3; j++) b.send('guess', { revision, card: mine })
  const draw = await rejoined.room((r) => r.phase === 'end')
  assert.equal(draw.winner, null)
  assert.deepEqual(
    draw.players.map((p) => [p.lives, p.wins]),
    [
      [0, 0],
      [0, 0],
    ],
  )
  rejoined.send('history')
  const { items } = await rejoined.wait('history')
  assert.equal(items.length, 1)
  assert.equal(items[0].winner, null)
  rejoined.send('start')
  const fresh = await b.room((r) => r.game === 2)
  assert.deepEqual(
    fresh.players.map((p) => p.lives),
    [3, 3],
  )
  assert.equal(fresh.cooldown, 0)
})

test('turn mode skips spent seats on next/previous, keeps voting and never restores hearts', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.now() })
  const { group } = await setup(t, { cooldownMs: 0 })
  const {
    clients: [a, b, c],
    views: [ra, rb],
  } = await group(3, [2], 'turn')
  let r = ra
  async function move(dir) {
    t.mock.timers.tick(3000)
    a.send('vote', { dir, revision: r.revision })
    c.send('vote', { dir, revision: r.revision })
    r = await a.room((s) => s.revision > r.revision)
  }
  for (let n = 2; n >= 0; n--) {
    a.send('guess', { card: ra.players[1].card, revision: r.revision })
    await a.room((s) => s.players[0].lives === n)
    await move(1)
    assert.equal(r.turn, 1)
    if (n) {
      await move(1)
      await move(1)
      assert.equal(r.turn, 0)
    }
  }
  await move(-1)
  assert.equal(r.turn, 2)
  await move(1)
  assert.equal(r.turn, 1)
  assert.equal(r.players[0].lives, 0)
  b.send('guess', { revision: r.revision, card: ra.players[1].card })
  assert.equal((await c.room((s) => s.phase === 'end')).winner, 1)
})
