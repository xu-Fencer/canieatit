import { test } from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { once, on } from 'node:events'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { Miniflare } from 'miniflare'
import WebSocket from 'ws'

const cfg = JSON.parse(readFileSync(new URL('../wrangler.jsonc', import.meta.url)))
const [binding] = cfg.durable_objects.bindings
const config = {
  name: cfg.name,
  compatibilityDate: cfg.compatibility_date,
  compatibilityFlags: cfg.compatibility_flags,
  assets: { directory: fileURLToPath(new URL('../' + cfg.assets.directory, import.meta.url)), hasUserWorker: true },
  manifest: {
    mainModule: 'worker.js',
    modules: { 'worker.js': { type: 'esm', contents: readFileSync(new URL('../dist/worker.js', import.meta.url), 'utf8') } }
  },
  env: { [binding.name]: { type: 'durable-object', worker: cfg.name, exportName: binding.class_name } },
  exports: { [binding.class_name]: { type: 'durable-object', storage: 'sqlite' } }
}

async function setup(t) {
  const mf = new Miniflare({ cf: false, workers: [{ config }] })
  const sockets = new Set()
  t.after(async () => {
    for (const socket of sockets) socket.terminate()
    await mf.dispose()
  })
  const { origin } = await mf.ready
  const url = origin.replace('http:', 'ws:') + '/ws'
  const evict = (webSockets = 'hibernate') =>
    mf.unsafeEvictDurableObject(cfg.name, binding.class_name, { name: 'lobby', webSockets })

  async function open() {
    const ws = new WebSocket(url, { origin })
    sockets.add(ws)
    ws.on('close', () => sockets.delete(ws))
    await once(ws, 'open')
    return ws
  }
  async function connect(id = randomUUID()) {
    const ws = await open()
    const messages = on(ws, 'message', { close: ['close'] })
    const send = (type, fields = {}) => ws.send(JSON.stringify({ type, ...fields }))
    async function receive(type = 'state', match = () => true) {
      for (;;) {
        const { done, value } = await messages.next()
        assert.ok(!done, 'Connection closed while waiting for ' + type)
        const message = JSON.parse(value[0])
        if (message.type === type && match(message)) return message
        if (message.type === 'error') assert.fail(message.message)
      }
    }
    send('hello', { id, name: '小麦', avatar: 1 })
    return {
      id, ws, send, receive, initial: await receive(),
      room: async predicate => (await receive('state', s => s.room && predicate(s.room))).room,
      close: async () => {
        const done = once(ws, 'close')
        ws.close()
        return (await done)[0]
      }
    }
  }
  return { origin, url, open, connect, evict }
}

test('serves the game and only accepts same-origin upgrades for the lobby', { timeout: 30000 }, async t => {
  const { origin, url } = await setup(t)
  const home = await fetch(origin + '/?room=1234')
  assert.equal(home.status, 200)
  assert.match(home.headers.get('Cache-Control'), /no-transform/)
  assert.match(home.headers.get('Content-Security-Policy'), /script-src 'self'/)
  const html = await home.text()
  const version = html.match(/app\.js\?v=([a-f0-9]{14})/)?.[1]
  assert.ok(version)
  const app = await fetch(origin + '/app.js?v=' + version)
  assert.match(app.headers.get('Content-Type'), /javascript/)
  assert.ok((await app.text()).includes('art.js?v=' + version))
  assert.equal(await (await fetch(origin + '/health')).text(), 'ok\n')
  assert.equal((await fetch(origin + '/ws')).status, 426)
  assert.equal((await fetch(origin + '/worker.mjs')).status, 404)
  for (const origin of [undefined, 'https://example.org']) {
    const ws = new WebSocket(url, { origin })
    await assert.rejects(once(ws, 'open'), /403/)
  }
})

test('sleep preserves private cards, votes, misses and identity takeover', { timeout: 30000 }, async t => {
  const { connect, evict } = await setup(t)
  const host = await connect()
  const friend = await connect()
  host.send('create')
  const { code } = await host.room(r => r.phase === 'lobby')
  host.send('settings', { mode: 'turn', packs: [2] })
  await host.room(r => r.mode === 'turn')
  friend.send('join', { code })
  await host.room(r => r.players.length === 2)
  host.send('start')
  const view = await host.room(r => r.phase === 'play')
  const secret = (await friend.room(r => r.phase === 'play')).players[0].card
  const { revision } = view
  host.send('guess', { revision, card: view.players[1].card })
  await host.room(r => r.locked)
  friend.send('vote', { revision, dir: 1 })
  await host.room(r => r.votes.next.length === 1)
  await evict()
  host.send('mode', { revision, mode: 'turn' })
  const awake = await host.room(r => r.mode === 'turn')
  assert.deepEqual(awake.deck, view.deck)
  assert.deepEqual(awake.votes.next, [1])
  assert.equal(awake.players[0].card, null)
  assert.equal(awake.players[0].lives, 2)
  assert.ok(awake.locked)
  assert.ok(awake.cooldown > 0)
  assert.ok(!JSON.stringify(awake).includes(friend.id))
  const closed = once(host.ws, 'close')
  const replacement = await connect(host.id)
  assert.equal((await closed)[0], 4001)
  assert.ok(replacement.initial.room.locked)
  assert.equal(await friend.close(), 1000)
  await replacement.room(r => !r.players[1].online && !r.votes.next.length)
  await evict()
  const resumed = await connect(friend.id)
  assert.equal(resumed.initial.room.players[0].card, secret)
  assert.equal(resumed.initial.room.players[1].card, null)
  replacement.send('mode', { mode: 'free', revision })
  const free = await resumed.room(r => r.mode === 'free')
  resumed.send('guess', { revision: free.revision, card: view.players[1].card })
  await resumed.room(r => r.phase === 'end')
  await evict()
  resumed.send('history')
  const { items } = await resumed.receive('history')
  assert.equal(items.length, 1)
  assert.ok(items[0].won)
  assert.equal(items[0].card, view.players[1].card)
  resumed.send('leave')
  await resumed.receive('state', s => !s.room)
  await evict()
  resumed.send('history')
  assert.deepEqual((await resumed.receive('history')).items, items)
})

test('a cold restart restores the game when all sockets were dropped', { timeout: 30000 }, async t => {
  const { connect, evict } = await setup(t)
  const host = await connect()
  const friend = await connect()
  host.send('create')
  const { code } = await host.room(r => r.phase === 'lobby')
  friend.send('join', { code })
  await host.room(r => r.players.length === 2)
  host.send('start')
  const view = await host.room(r => r.phase === 'play')
  const secret = (await friend.room(r => r.phase === 'play')).players[0].card
  const closed = Promise.all([host, friend].map(p => once(p.ws, 'close')))
  await evict('close')
  await closed

  const back = await connect(friend.id)
  assert.deepEqual(back.initial.room.deck, view.deck)
  assert.equal(back.initial.room.players[0].online, false)
  assert.equal(back.initial.room.players[0].card, secret)
  assert.equal(back.initial.room.players[1].card, null)
  const returningHost = await connect(host.id)
  assert.equal(returningHost.initial.room.host, returningHost.initial.room.self)
  assert.equal(returningHost.initial.room.players[1].card, view.players[1].card)
  await back.room(r => r.players.every(p => p.online))
  returningHost.send('guess', { revision: view.revision, card: secret })
  await back.room(r => r.phase === 'end' && r.winner === 0)
})

test('closing one room during hibernation cycles leaves the other table intact', { timeout: 30000 }, async t => {
  const { connect, evict } = await setup(t)
  const first = await connect()
  const second = await connect()
  first.send('create')
  const a = await first.room(r => r.phase === 'lobby')
  second.send('create')
  const b = await second.room(r => r.phase === 'lobby')
  assert.notEqual(a.code, b.code)
  second.send('settings', { mode: 'turn', packs: [3] })
  await second.room(r => r.mode === 'turn')
  await evict()

  first.send('leave')
  await first.receive('state', s => !s.room)
  await evict()
  first.send('join', { code: a.code })
  assert.match((await first.receive('error')).message, /找不到这个房间/)
  first.send('join', { code: b.code })
  const table = await first.room(r => r.players.length === 2)
  assert.equal(table.self, 1)
  assert.equal(table.host, 0)
  assert.equal(table.mode, 'turn')
  assert.deepEqual(table.packs, [3])
  second.send('start')
  const deal = await first.room(r => r.phase === 'play')
  assert.equal(deal.code, b.code)
  assert.deepEqual(deal.deck, (await second.room(r => r.phase === 'play')).deck)
})

test('a silent socket times out even while the lobby sleeps', { timeout: 40000 }, async t => {
  const { open, evict } = await setup(t)
  const socket = await open()
  const closed = once(socket, 'close')
  await evict()
  assert.equal((await closed)[0], 4008)
})

// Exercise the real three-minute alarm without slowing down every local run.
if (process.env.CHECK_EXPIRY) {
  test('a disconnected host loses their reserved seat after three minutes', { timeout: 215000 }, async t => {
    const { connect, evict } = await setup(t)
    const host = await connect()
    const friend = await connect()
    host.send('create')
    const { code } = await host.room(r => r.phase === 'lobby')
    friend.send('join', { code })
    await host.room(r => r.players.length === 2)
    host.send('start')
    await friend.room(r => r.phase === 'play')
    const start = Date.now()
    assert.equal(await host.close(), 1000)
    await friend.room(r => !r.players[0].online)
    await evict()
    const lobby = await friend.room(r => r.players.length === 1)
    assert.ok(Date.now() - start >= 179900)
    assert.equal(lobby.phase, 'lobby')
    assert.equal(lobby.host, lobby.self)
    assert.equal((await connect(host.id)).initial.room, null)
  })
}
