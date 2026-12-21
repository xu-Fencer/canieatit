import test from 'node:test'
import assert from 'node:assert/strict'
import { names, icon, avatarCount, avatar } from '../public/art.js'
import { packs } from '../public/packs.js'
import { nicknames } from '../public/presets.js'

test('280 unique names and drawings, 12 avatars, 48 preset names', () => {
  assert.equal(names.length, 280)
  assert.equal(new Set(names).size, 280)
  const drawings = names.map((name, i) => icon(i))
  assert.equal(new Set(drawings).size, 280)
  assert.equal(avatarCount, 12)
  assert.equal(new Set(nicknames).size, 48)
  for (const svg of drawings.concat(Array.from({ length: avatarCount }, (_, i) => avatar(i)))) {
    assert.match(svg, /<svg[^>]*viewBox=/)
    assert.doesNotMatch(svg, /undefined|NaN/)
  }
})

test('catalog ranges match drawings and previews', () => {
  let next = 0
  for (const pack of packs) {
    assert.equal(pack.start, next)
    assert.ok(pack.size >= 24)
    assert.ok(pack.cover.every((id) => id >= next && id < next + pack.size))
    next += pack.size
  }
  assert.equal(next, names.length)
  assert.deepEqual(
    packs.map((p) => names[p.start]),
    ['苹果', '钥匙', '狮子', '鲸鱼', '汉堡', '冰淇淋', '小汽车', '足球'],
  )
})
