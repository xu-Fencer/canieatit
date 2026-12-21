// Generate the printable contact sheet from the same art and IDs as the game.
import { writeFileSync } from 'node:fs'
import { names, icon } from '../public/art.js'
import { packs } from '../public/packs.js'

const cols = 10
const escape = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const rows = []
let y = 116
for (const pack of packs) {
  rows.push(`<g transform="translate(46 ${y})">
    <rect width="15" height="34" rx="6" fill="#ffcf39"/>
    <text x="32" y="28" font-weight="bold" font-size="30">${escape(pack.name)}</text>
    <text x="216" y="26" font-size="20" fill="#796f5c">${pack.size} 张</text></g>`)
  y += 56
  for (let i = 0; i < pack.size; i++) {
    const id = pack.start + i
    const x = 46 + (i % cols) * 138
    const top = y + Math.floor(i / cols) * 160
    const art = icon(id).replace('<svg ', '<svg x="10" y="15" width="108" height="91" ')
    rows.push(`<g transform="translate(${x} ${top})">
      <title>#${id} · ${escape(names[id])}</title>
      <rect width="126" height="146" rx="16" fill="#fffefa" stroke="#292922" stroke-width="3"/>
      ${art}
      <text x="63" y="132" text-anchor="middle" font-size="21" font-weight="bold">${escape(names[id])}</text>
    </g>`)
  }
  y += Math.ceil(pack.size / cols) * 160 + 32
}
const height = y + 16
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1460" height="${height}"
  viewBox="0 0 1460 ${height}" font-family="system-ui, sans-serif" fill="#292922" lang="zh-CN">
  <title>能吃吗 · ${names.length} 张牌</title>
  <rect width="100%" height="100%" fill="#fcf8ed"/>
  <text x="46" y="74" font-size="44" font-weight="900">能吃吗　·　can i eat it</text>
  <text x="1414" y="71" text-anchor="end" font-size="24">${packs.length} 个主题　/　${names.length} 张牌</text>
  ${rows.join('\n')}
</svg>\n`
writeFileSync(new URL('../docs/media/deck.svg', import.meta.url), svg)
