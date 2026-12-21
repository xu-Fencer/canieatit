import assert from 'node:assert/strict'
import { once } from 'node:events'
import { readFileSync, readdirSync } from 'node:fs'
import WebSocket from 'ws'

// Compare this checkout to the site without creating a player or a match.
const config = JSON.parse(readFileSync(new URL('./wrangler.jsonc', import.meta.url)))
const origin = new URL(process.argv[2] || 'https://' + config.routes[0].pattern).origin
const dir = new URL('./.assets/', import.meta.url)
const html = readFileSync(new URL('index.html', dir), 'utf8')
const version = html.match(/app\.js\?v=([a-f0-9]{14})/)?.[1]
assert.ok(version, 'Missing asset version')

async function request(path) {
  const res = await fetch(origin + path, { signal: AbortSignal.timeout(20000), redirect: 'error' })
  assert.equal(res.status, 200, `${path} returned ${res.status}`)
  return res
}

assert.equal(await (await request('/health')).text(), 'ok\n')
const files = readdirSync(dir).filter(name => name !== '_headers')
for (const name of files) {
  const path = name === 'index.html' ? '/' : '/' + name + '?v=' + version
  const res = await request(path)
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff', name)
  const body = new Uint8Array(await res.arrayBuffer())
  assert.ok(readFileSync(new URL(name, dir)).equals(body), 'File differs from local build: ' + name)
}
assert.equal(await (await request('/?room=1234')).text(), html)
console.log(`${origin} serves all ${files.length} files, invite links and /health`)

const socket = new WebSocket(origin.replace(/^http/, 'ws') + '/ws', { origin, handshakeTimeout: 15000 })
try {
  await once(socket, 'open')
  const close = once(socket, 'close', { signal: AbortSignal.timeout(10000) })
  socket.close(1000)
  assert.equal((await close)[0], 1000)
  console.log('WebSocket opened and closed normally')
} finally {
  socket.terminate()
}
