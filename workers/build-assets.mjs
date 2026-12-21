import { createHash } from 'node:crypto'
import { mkdirSync, readdirSync, readFileSync, writeFileSync, unlinkSync } from 'node:fs'

// Only publish the game's flat public directory. Give the entry point and all
// transitive imports the same cache key, including after a card-only change.
const src = new URL('../public/', import.meta.url)
const out = new URL('./.assets/', import.meta.url)
const hash = createHash('sha256')
const files = new Map()
for (const file of readdirSync(src, { withFileTypes: true })) {
  if (!file.isFile() || !/^[\w-]+\.(html|css|js|svg|png|webp|ico|woff2|ttf|txt)$/.test(file.name)) continue
  const data = readFileSync(new URL(file.name, src))
  files.set(file.name, data)
  hash.update(file.name).update(data)
}
const version = hash.digest('hex').slice(0, 14)
mkdirSync(out, { recursive: true })
for (const name of readdirSync(out)) {
  if (name !== '_headers' && !files.has(name)) unlinkSync(new URL(name, out))
}
for (const [name, data] of files) {
  const body = /\.(html|css|js)$/.test(name) ? data.toString().replaceAll('?v=1', '?v=' + version) : data
  writeFileSync(new URL(name, out), body)
}
const config = JSON.parse(readFileSync(new URL('./wrangler.jsonc', import.meta.url)))
const hosts = (config.routes ?? []).filter(r => r.custom_domain).map(r => 'wss://' + r.pattern)
const connect = ["'self'", ...hosts].join(' ')
writeFileSync(new URL('_headers', out), `/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: same-origin
  Content-Security-Policy: default-src 'none'; img-src 'self'; font-src 'self'; script-src 'self'; style-src 'self'; connect-src ${connect}; base-uri 'none'; form-action 'none'; frame-ancestors 'none'
/
  Cache-Control: no-cache, no-transform
`)
