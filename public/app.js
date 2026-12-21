import { avatar, icon, names, avatarCount } from './art.js?v=1'
import { packs, allPacks, livesPerGame } from './packs.js?v=1'
import { nicknames } from './presets.js?v=1'

const app = document.querySelector('#app')
const modal = document.querySelector('#modal')
const toastBox = document.querySelector('#toast')
const random = (n) => Math.floor(Math.random() * n)
const get = (key) => {
  try {
    return JSON.parse(localStorage.getItem('canieatit:' + key))
  } catch {
    return null
  }
}
function save(key, value) {
  try {
    localStorage.setItem('canieatit:' + key, JSON.stringify(value))
  } catch {
    toast('浏览器无法保存数据，刷新可能丢失身份')
  }
}
let toastTimeout
function toast(message) {
  clearTimeout(toastTimeout)
  toastBox.textContent = message
  toastBox.classList.add('visible')
  toastTimeout = setTimeout(() => toastBox.classList.remove('visible'), 2700)
}
const previousId = get('id')
const id =
  typeof previousId === 'string' &&
  /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(previousId)
    ? previousId
    : crypto.randomUUID()
save('id', id)
const cached = get('profile')
let me = {
  name: nicknames.includes(cached?.name) ? cached.name : nicknames[random(nicknames.length)],
  avatar:
    Number.isInteger(cached?.avatar) && cached.avatar >= 0 && cached.avatar < avatarCount
      ? cached.avatar
      : random(avatarCount),
  wins: 0,
  games: 0,
}
let room = null,
  connected = false,
  socket,
  retry,
  attempts = 0,
  paused = false
let firstAction = null,
  initialized = false
let panel = '',
  profile,
  page,
  records,
  picking = false,
  choice = null,
  cooldown = 0,
  voteAfter = 0,
  pending = false
let excluded = new Set(),
  boardKey = '',
  invite = new URL(location.href).searchParams.get('room')
const player = (seat) => room.players.find((p) => p.seat === seat)
const isHost = () => room.self === room.host
const allHere = (table = room) => table.players.every((p) => p.online)
const modeName = (mode) => (mode === 'free' ? '自由模式' : '轮流模式')
const seatName = (p) => (p.seat === room.self ? '我' : p.name)
const nickname = (name) => `<span class="nickname">${name}</span>`
const btn = (act, label, cls = '', attrs = '') =>
  `<button data-act="${act}" class="${cls}" ${attrs}>${label}</button>`
const svg = (d, cls = '', fill = 'none') =>
  `<svg class="${cls}" viewBox="0 0 24 24" fill="${fill}" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.3" aria-hidden="true"><path d="${d}"/></svg>`
const heartPath = 'M12 21C8 18 2 13 2 8C2 2 9 1 12 6C15 1 22 2 22 8C22 13 16 18 12 21Z'
const trophy = svg(
  'M6 3H18V9Q18 15 12 16Q6 15 6 9ZM6 5H2Q2 12 8 12M18 5H22Q22 12 16 12M12 16V20M7 21H17',
  'trophy',
  '#ffcd55',
)
function health(n) {
  return `<span class="health" data-lives="${n}" role="img" aria-label="剩余 ${n} 颗心，还可猜 ${n} 次">${Array.from({ length: livesPerGame }, (_, i) => (i < n ? svg(heartPath, 'heart', '#ff665e') : svg(heartPath, 'heart empty'))).join('')}</span>`
}
const spark = svg('M10 13L4 4M18 11L19 3M7 20L1 17', 'spark')
const arrow = svg('M15 5L8 12L15 19', 'arrow')
const check = svg('M4 12L10 18L21 5', 'check')
const back = (label) => btn('leave', arrow + label, 'back')
const logo = '<img class="logo" src="./face.svg?v=1" alt="">'
const pic = (i) => `<span class="pic">${icon(i)}</span>`
const face = (i) => `<span class="face">${avatar(i)}</span>`
const big = (act, label, attrs = '') => btn(act, spark + label, 'big primary', attrs)
const signal = () =>
  btn(
    'signal',
    svg(
      connected
        ? 'M2 8Q12 -1 22 8M6 12Q12 6 18 12M10 17Q12 15 14 17'
        : 'M2 8Q12 -1 22 8M6 12Q12 6 18 12M10 17Q12 15 14 17M3 3L21 21',
    ),
    'signal ' + (connected ? '' : 'down'),
    `aria-label="${connected ? '已连接' : '正在重连'}"`,
  )
const errorIcon = svg('M3 3L21 21M3 21L21 3')
const reload = svg('M20 5L20 11L14 11M20 11A8 8 0 1 0 18.5 18')
function home() {
  return `<section data-phase="home" class="home">
    <header>${btn('profile', face(me.avatar) + me.name + svg('M4 16L16 4Q18 2 21 6L9 18L3 20ZM14 6L18 10', 'edit'), 'account')}
      <div>${signal()}${btn('history', '我的战绩' + arrow, 'historyLink')}</div>
    </header>
    <div class="welcome">
      <div class="brand">
        <div class="fan"><i>${icon(0)}</i><i>${icon(50)}</i>${logo}
          ${svg('M12 1Q13 11 22 12Q13 13 12 23Q10 13 2 12Q10 11 12 1Z', 'glint', '#ffda53')}
          ${svg('M12 1Q13 11 22 12Q13 13 12 23Q10 13 2 12Q10 11 12 1Z', 'glint g2', '#bce7d6')}
        </div>
        <h1><span class="mark">能吃吗</span></h1>
        <p>can i eat it</p>
      </div>
      <div class="homeActions">
        ${big('create', '创建房间')}${btn('join', '加入房间', 'big')}
      </div>
    </div>
  </section>`
}
function seatSlot(n) {
  const p = player(n)
  const note = !p
    ? '点击入座'
    : !p.online
      ? '重连中'
      : [p.seat === room.self ? '我' : '', p.seat === room.host ? '房主' : ''].filter(Boolean).join(' · ') ||
        '已入座'
  return `<button data-seat="${n}" class="slot s${n} ${!p ? 'empty' : n === room.self ? 'mine' : ''}" ${p && (!isHost() || room.self === n) ? 'disabled' : ''}>
    ${p ? face(p.avatar) : '<b>＋</b>'}<span>${n + 1} ${p ? nickname(p.name) : '空位'}<small>${note}</small></span></button>`
}
let draft = new Set()
function packTotal(ids) {
  return [...ids].reduce((total, i) => total + packs[i].size, 0)
}
function packSummary() {
  const ids = room.packs
  const title =
    ids.length === packs.length
      ? '全部主题'
      : ids.length <= 2
        ? ids.map((i) => packs[i].name).join(' · ')
        : '混合主题'
  const cover = ids.length === 1 ? packs[ids[0]].cover : ids.slice(0, 3).map((i) => packs[i].cover[0])
  return btn(
    'packs',
    `<span class="sampleFan">${cover.map(pic).join('')}</span>
    <span class="packSummary"><strong>${title}</strong><small>${ids.length} 个主题 · ${packTotal(ids)} 张</small></span>
    ${arrow}`,
    'choosePacks',
    `aria-label="${isHost() ? '选择' : '查看'}牌库，${title}"`,
  )
}
function packTile({ name, size, cover }, i) {
  return `<button data-pack="${i}" aria-pressed="${draft.has(i)}" ${isHost() ? '' : 'disabled'} class="pack">
    <span class="illustrations">${cover.map(pic).join('')}</span><i>${check}</i>
    <span class="caption"><strong>${name}</strong><small>${size} 张</small></span></button>`
}
function packPanel() {
  return dialog(
    isHost() ? '选择牌库' : '本局牌库',
    `
    <div class="packTools">
      <strong class="summary"></strong>
      ${isHost() ? btn('toggleAll', '', 'smallBtn') : '<small>房主可修改</small>'}
    </div>
    <div class="library">${packs.map(packTile).join('')}</div>
    <div class="packFoot"><small>所选牌合在一起，随机抽 24 张</small>
    ${isHost() ? btn('applyPacks', '确认选择', 'big primary') : btn('close', '知道了', 'big')}</div>`,
  )
}
function updatePacks() {
  for (const el of modal.querySelectorAll('[data-pack]')) {
    el.setAttribute('aria-pressed', draft.has(Number(el.dataset.pack)))
  }
  modal.querySelector('.summary').textContent =
    '已选 ' + draft.size + ' / ' + packs.length + ' 个主题 · ' + packTotal(draft) + ' 张'
  if (isHost()) {
    modal.querySelector('[data-act=toggleAll]').textContent = draft.size === packs.length ? '清空' : '全选'
    const apply = modal.querySelector('[data-act=applyPacks]')
    apply.disabled = !draft.size
    apply.textContent = draft.size ? '确认选择' : '至少选一个主题'
  }
}
function modeSwitch() {
  const enabled = isHost() && (room.phase === 'lobby' || (connected && allHere()))
  return `<div class="switch" role="group" aria-label="游戏模式">${['free', 'turn']
    .map((mode) => {
      const selected = room.mode === mode
      return `<button aria-pressed="${selected}" data-mode="${mode}" ${enabled ? '' : 'disabled'}>${selected ? check : ''}${modeName(mode)}</button>`
    })
    .join('')}</div>`
}
function lobby() {
  const n = room.players.length
  const canStart = n >= 2 && allHere()
  return `<section data-phase="lobby" class="lobby">
    <header>${back('退出')}<h2>等大家入座</h2>${signal()}</header>
    <div class="setup">
      <div class="seating">
        <div class="joinCode">房间号 <b class="mark" data-code="${room.code}">${room.code}</b>${btn('copy', '复制邀请', 'smallBtn')}</div>
        <div class="subhead">按实座顺时针入座 <small>${n} / 4 人</small></div>
        <div class="ring">
          <div class="tabletop"><svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round">
            <path d="M12 51C8 3 83 -6 89 45L78 37M89 45L95 31M88 55C83 101 17 99 12 57L6 71M12 57L23 66"/></svg>顺时针</div>
          ${[0, 1, 2, 3].map(seatSlot).join('')}
        </div>
        <small>${isHost() ? '点桌友可与其交换座位，满 2 人即可开始' : '点空位换座，等待房主发牌'}</small>
      </div>
      <div class="settings">
        <div class="subhead">模式</div>
        ${modeSwitch()}
        <small>${room.mode === 'free' ? '自由发言，随时可以猜自己的牌。' : '按座位轮流猜，两人同意即可切换轮次。'}</small>
        <div class="subhead">牌库 <small>每局抽 24 张</small></div>
        ${packSummary()}
        ${isHost() ? big('start', n < 2 ? '等待桌友入座' : !allHere() ? '等待桌友重连' : '开始发牌', canStart ? '' : 'disabled') : btn('copy', '邀请桌友', 'big')}
      </div>
    </div>
  </section>`
}

function tile(card) {
  const off = excluded.has(card)
  return `<button data-card="${card}" class="tile${off ? ' off' : ''}" aria-pressed="${off}">${pic(card)}<span>${names[card]}</span></button>`
}
function person(p, index) {
  const mine = p.seat === room.self
  const active = room.mode === 'turn' && room.turn === p.seat
  const q = svg('M5 7C6 -2 22 0 18 9Q17 11 13 13Q11 14 11 16M11 21L11 21.3', 'question')
  return `<div class="person pos${index}${active ? ' active' : ''}${mine ? ' mine' : ''}${p.online ? '' : ' away'}" data-player="${p.seat}" data-answer="${p.card ?? ''}">
    <span class="seatNo">${p.seat + 1}</span><span class="playerName">${face(p.avatar)}${seatName(p)}</span>
    <span class="wins" aria-label="本房 ${p.wins} 胜">${trophy}${p.wins}</span>
    ${mine ? q : pic(p.card)}<span class="object">${mine ? '我的牌' : names[p.card]}</span>${health(p.lives)}${p.online ? '' : '<span class="offline">重连中</span>'}
    </div>`
}
function myVote(table = room) {
  return ['prev', 'next'].find((dir) => table.votes[dir].includes(table.self))
}
function vote(dir) {
  const prev = dir === 'prev'
  const label = prev ? '上一轮' : '下一轮'
  const requested = room.votes[dir].some((seat) => seat !== room.self)
  return btn(
    dir,
    prev ? arrow + label : label + arrow,
    requested ? 'vote requested' : 'vote',
    `aria-label="${requested ? '同意' : ''}${label}" ${!allHere() || (prev && !room.canRewind) ? 'disabled' : ''}`,
  )
}
function guessButton() {
  if (picking) return btn('cancel', '取消猜牌', 'big')
  if (!player(room.self).lives) return btn('guess', '机会已用完', 'big muted', 'disabled')
  if (pending) return btn('guess', '确认中…', 'big muted', 'disabled')
  const remaining = Math.ceil((cooldown - Date.now()) / 1000)
  const wait = !allHere()
    ? '等待桌友重连'
    : !connected
      ? '正在重连…'
      : room.mode === 'turn' && !player(room.turn).lives
        ? '请投票换轮'
        : room.mode === 'turn' && room.turn !== room.self
          ? '等待' + player(room.turn).name + '猜牌'
          : room.locked
            ? '本轮已猜过'
            : remaining > 0
              ? remaining + ' 秒后再猜'
              : ''
  return wait ? btn('guess', wait, 'big muted', 'disabled') : big('guess', '我要猜！')
}
function play() {
  const turn = room.mode === 'turn'
  const who = turn && player(room.turn)
  const status = picking ? '点选你的答案' : `剩 ${24 - excluded.size} / 24`
  const players = room.players.slice().sort((a, b) => a.seat - b.seat)
  return `<section class="game ${turn ? 'guided' : ''} ${picking ? 'picking' : ''}" data-phase="play">
    <header>
      <strong class="roomCode" data-code="${room.code}">${logo}<span>房间</span> ${room.code}</strong><b>第 ${room.game} 局</b>
      <strong class="mode mark">${modeName(room.mode)}</strong>
      <span class="leftCount">${status}</span>${signal()}
      ${btn('more', '<i></i><i></i><i></i>', 'more', 'aria-label="房间菜单"')}
    </header>
    <div class="deck">${room.deck.map(tile).join('')}</div>
    <aside class="sidebar">
      <div class="roundHead">${
        turn
          ? `<strong class="mark" data-round="${room.round}">第 ${room.round} 轮</strong><b>${!who.lives ? '等待换轮' : who.seat === room.self ? '轮到我猜' : nickname(who.name) + '在猜'}</b><small>顺时针 ↻</small>`
          : `<b>顺时针座位 ↻</b><small>${trophy} 本房胜场</small>`
      }</div>
      <div class="seats count${players.length}">${players.map(person).join('')}</div>
      ${turn ? `<div class="votes">${vote('prev')}${vote('next')}</div>` : ''}
      <div class="guessRow">${guessButton()}</div>
    </aside>
  </section>`
}
function end() {
  const w = player(room.winner)
  return `<section class="end" data-phase="end">
    <header>${btn('home', arrow + '退出', 'back')}<strong>第 ${room.game} 局</strong>${signal()}</header>
    <div class="results">
    <h2><span class="mark">${spark}${w ? (w.seat === room.self ? '我' : nickname(w.name)) + '猜对了！' : '本局平局'}</span></h2>
    <p>${w ? trophy + ' 本房第 ' + w.wins + ' 胜' : '大家的爱心都用完了'}</p>
    <div class="reveal">${room.players.map((p) => `<div class="${p === w ? 'won' : ''}">${pic(p.card)}<b>${names[p.card]}</b><span>${face(p.avatar)}${seatName(p)}</span></div>`).join('')}</div>
    ${room.players.some((p) => p.left) ? '<small>有桌友离开了，请房主先返回房间。</small>' : ''}
    <div class="again">${isHost() ? btn('lobby', '返回房间', 'big') + big('again', '再来一局', allHere() ? '' : 'disabled') : '等待房主开始下一局…'}</div>
    </div>
  </section>`
}
function render() {
  const active = document.activeElement?.dataset
  app.innerHTML = !room ? home() : room.phase === 'lobby' ? lobby() : room.phase === 'play' ? play() : end()
  if (!modal.open && active && document.body.matches(':focus-within') === false) {
    if (active.card) app.querySelector('[data-card="' + active.card + '"]')?.focus({ preventScroll: true })
  }
}
function closePanel() {
  panel = ''
  modal.close()
  modal.innerHTML = ''
}
function dialog(title, body) {
  return `<header><h2 id="dialogTitle">${title}</h2>${btn('close', errorIcon, 'x', 'aria-label="关闭"')}</header>${body}`
}
function historyRows() {
  if (!records) return '<p>正在读取战绩…</p>'
  if (!records.length) return '<p>还没有战绩，和朋友玩一局吧！</p>'
  const date = new Intl.DateTimeFormat('zh-CN', {
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
  return (
    '<ul>' +
    records
      .map(
        (it) => `<li>
    <span class="recordCard">${pic(it.card)}${names[it.card]}</span>
    <span>${it.count} 人 · ${it.mode === 'free' ? '自由' : '轮流'}<small>${date.format(it.time)}</small></span>
    <b class="${it.won ? 'win' : ''}">${it.winner === null ? '平局' : (it.won ? '我' : nickname(it.winner)) + '赢了'}</b>
  </li>`,
      )
      .join('') +
    '</ul>'
  )
}
function panelBody() {
  if (panel === 'packs') return packPanel()
  if (panel === 'join')
    return dialog(
      '加入房间',
      `<form>
      <label for="code">输入朋友的 4 位房间号</label>
      <input id="code" name="code" type="text" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" required autocomplete="off" autofocus>
      ${big('enter', '加入房间', 'type="submit"')}
    </form>`,
    )
  if (panel === 'history')
    return dialog(
      '我的战绩',
      `
    <div class="stats">${face(me.avatar)}<div><strong>${me.name}</strong>
    <span class="mark">${me.games} 局　${me.wins} 胜　${me.games ? Math.round((me.wins * 100) / me.games) : 0}% 胜率</span></div></div>
    <div class="subhead">最近对局</div>${historyRows()}`,
    )
  if (panel === 'profile')
    return dialog(
      '换个模样',
      `
    <div class="subhead">头像 ${btn('shuffle', reload + '随机', 'shuffle')}</div>
    <div class="avatars">${Array.from({ length: avatarCount }, (_, i) => `<button data-avatar="${i}" aria-pressed="${i === profile.avatar}" aria-label="头像 ${i + 1}">${face(i)}</button>`).join('')}</div>
    <div class="subhead">昵称 ${btn('names', '换一组' + reload, 'shuffle')}</div>
    <div class="options">${nicknames
      .slice(page * 8, page * 8 + 8)
      .map((n) => `<button data-name="${n}" aria-pressed="${n === profile.name}">${n}</button>`)
      .join('')}</div>
    ${big('save', '保存 · ' + nickname(profile.name))}`,
    )
  if (panel === 'voting') {
    const action = myVote() === 'prev' ? '返回上一轮' : '进入下一轮'
    return `${btn('close', errorIcon, 'x', 'aria-label="关闭并撤票"')}
      <div class="waitingArt" aria-hidden="true">${face(me.avatar)}<span class="bubble"><i></i><i></i><i></i></span></div>
      <h2 id="dialogTitle"><span class="mark">${allHere() ? '正在等待桌友确认' : '正在等待桌友重连'}</span></h2>
      ${btn('cancelVote', '取消' + action, 'big')}`
  }
  if (panel === 'confirm')
    return `<div class="confirm">${pic(choice)}
    <h2 id="dialogTitle">确定猜「${names[choice]}」吗？</h2>
    <p>${health(player(room.self).lives)} ${player(room.self).lives === 1 ? '最后一次机会，猜错后本局不能再猜。' : room.mode === 'turn' ? '猜错扣一颗心，本轮不能再猜，冷却 15 秒。' : '猜错扣一颗心，15 秒后可再猜。'}</p>
    <div class="pair">${btn('close', '再想想', 'big')}${btn('confirm', '确认猜牌', 'big primary')}</div></div>`
  if (panel === 'more')
    return dialog(
      '房间 ' + room.code,
      `
    <div class="subhead">第 ${room.game} 局 · ${room.players.length} 人<small>${!connected ? '正在重连…' : !isHost() ? '由房主切换模式' : !allHere() ? '等待桌友重连' : '切换模式不重新发牌'}</small></div>
    ${modeSwitch()}
    <div class="rules"><strong>${room.mode === 'turn' ? '按座位轮流猜，每轮限猜一次。两人选同一方向即可换轮，发起人可撤票。' : '自由发言，任何人都可以先猜。'}</strong>
    猜自己的问号牌，桌友只答“是”或“不是”。点牌排除，再点恢复，先猜对的人获胜。每人三颗心，猜错扣一颗并冷却 15 秒。用完仍可回答和投票，全员用完则平局。</div>
    <div class="pair">${btn('leave', '退出房间', 'big danger')}${btn('close', '继续游戏', 'big primary')}</div>`,
    )
  if (panel === 'leave')
    return dialog(
      '退出房间？',
      `<p>${room.phase === 'play' ? '本局将取消，所有人都不计战绩。' : '离开后本房胜场会清零，历史战绩保留。'}</p><div class="pair">${btn('close', '留下', 'big')}${btn('confirmLeave', '确认退出', 'big')}</div>`,
    )
  if (panel === 'invite')
    return dialog(
      '邀请桌友',
      `<p>复制下面的链接发给朋友</p><input readonly value="${inviteLink()}" autofocus>`,
    )
  if (panel === 'switch')
    return dialog(
      '加入 ' + invite + ' 房间？',
      `<p>要先退出目前的房间${room.phase === 'play' ? '，这会取消当前对局' : ''}。</p><div class="pair">${btn('stay', '留在这里', 'big')}${btn('change', '退出并加入', 'big primary')}</div>`,
    )
  if (panel === 'paused')
    return `<h2 id="dialogTitle">${paused === 4001 ? '已在另一页面打开' : '在线人数已满'}</h2><p>${paused === 4001 ? '同一浏览器身份只能同时使用一个页面。' : '目前已有 100 人在线，请稍后再试。'}</p>${big('retry', paused === 4001 ? '在这里继续' : '重新连接')}`
}
function show(kind) {
  panel = kind
  modal.className = kind
  modal.innerHTML = panelBody()
  if (kind === 'packs') updatePacks()
  if (!modal.open) modal.showModal()
  modal.scrollTop = 0
}
function dismiss() {
  if (panel === 'paused') return
  if (panel === 'voting') return send('cancelVote', { revision: room.revision })
  if (panel === 'switch') invite = null
  if (panel === 'join') firstAction = null
  closePanel()
}
modal.addEventListener('cancel', (e) => {
  e.preventDefault()
  dismiss()
})
modal.addEventListener('click', (e) => {
  if (e.target !== modal || panel === 'voting') return
  const r = modal.getBoundingClientRect()
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dismiss()
})
modal.addEventListener('submit', (e) => {
  e.preventDefault()
  send('join', { code: modal.querySelector('input').value })
})
function send(type, data = {}) {
  if (!connected || socket.readyState !== WebSocket.OPEN) {
    if (!initialized && !paused && !attempts && ['create', 'profile', 'join'].includes(type)) {
      firstAction = { type, data }
      return true
    }
    toast('正在连接，请稍后再试')
    return false
  }
  socket.send(JSON.stringify({ type, ...data }))
  return true
}
function remember() {
  save('board', { key: boardKey, excluded: [...excluded] })
}
function pickCard(card, el) {
  if (picking) {
    if (excluded.has(card)) return toast('这张已排除，取消猜牌后可点它恢复')
    choice = card
    show('confirm')
    return
  }
  if (excluded.has(card)) excluded.delete(card)
  else excluded.add(card)
  el.classList.toggle('off', excluded.has(card))
  el.setAttribute('aria-pressed', excluded.has(card))
  app.querySelector('.leftCount').textContent = '剩 ' + (24 - excluded.size) + ' / 24'
  remember()
}
function inviteLink() {
  return location.origin + location.pathname + '?room=' + room.code
}
async function copy() {
  try {
    await navigator.clipboard.writeText(inviteLink())
    toast('已复制邀请链接')
  } catch {
    if (room?.phase === 'lobby') {
      show('invite')
      modal.querySelector('input').select()
    }
  }
}
function chooseProfile() {
  page = Math.floor(nicknames.indexOf(profile.name) / 8)
  show('profile')
}
document.addEventListener('click', (e) => {
  const el = e.target.closest('button')
  if (!el || el.disabled || !el.isConnected) return
  const a = el.dataset
  if (a.card != null) return pickCard(Number(a.card), el)
  if (a.seat != null) return send('seat', { seat: Number(a.seat) })
  if (a.mode) {
    if (a.mode === room.mode) return
    if (room.phase === 'play') return send('mode', { mode: a.mode, revision: room.revision })
    return send('settings', { mode: a.mode, packs: room.packs })
  }
  if (a.pack != null && isHost()) {
    const pack = Number(a.pack)
    if (draft.has(pack)) draft.delete(pack)
    else draft.add(pack)
    return updatePacks()
  }
  if (a.avatar != null) {
    profile.avatar = Number(a.avatar)
    return show('profile')
  }
  if (a.name) {
    profile.name = a.name
    return show('profile')
  }
  switch (a.act) {
    case 'packs':
      draft = new Set(room.packs)
      show('packs')
      break
    case 'toggleAll':
      draft = new Set(draft.size === packs.length ? [] : allPacks)
      updatePacks()
      break
    case 'applyPacks':
      if (draft.size && send('settings', { mode: room.mode, packs: [...draft] })) closePanel()
      break
    case 'close':
    case 'cancelVote':
    case 'stay':
      dismiss()
      break
    case 'join':
    case 'more':
    case 'leave':
      show(a.act)
      break
    case 'create':
    case 'start':
    case 'lobby':
      send(a.act)
      break
    case 'again':
      send('start')
      break
    case 'change':
    case 'home':
    case 'confirmLeave':
      if (send('leave')) closePanel()
      break
    case 'signal':
      toast(connected ? '已连接' : '正在重新连接…')
      break
    case 'retry':
      paused = false
      closePanel()
      connect()
      break
    case 'profile':
      profile = { name: me.name, avatar: me.avatar }
      chooseProfile()
      break
    case 'shuffle':
      profile = { name: nicknames[random(nicknames.length)], avatar: random(avatarCount) }
      chooseProfile()
      break
    case 'names':
      page = (page + 1) % (nicknames.length / 8)
      show('profile')
      break
    case 'save':
      if (send('profile', profile)) closePanel()
      break
    case 'history':
      records = null
      show('history')
      if (connected) send('history')
      break
    case 'copy':
      copy()
      break
    case 'guess':
      if (excluded.size === 24) return toast('先点一下要恢复的牌')
      picking = true
      render()
      break
    case 'cancel':
      picking = false
      render()
      break
    case 'confirm':
      if (!pending && send('guess', { card: choice, revision: room.revision })) {
        pending = true
        picking = false
        closePanel()
        render()
      }
      break
    case 'next':
    case 'prev':
      if (performance.now() < voteAfter) return
      send('vote', { dir: a.act === 'next' ? 1 : -1, revision: room.revision })
      break
  }
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !modal.open && picking) {
    picking = false
    render()
  }
})
function sync(data) {
  const wasConnected = connected
  connected = true
  attempts = 0
  pending = false
  me = data.me
  save('profile', { name: me.name, avatar: me.avatar })
  const last = room
  room = data.room
  if (last?.phase !== room?.phase || room?.code !== last?.code) {
    closePanel()
    toastBox.classList.remove('visible')
  }
  if (panel === 'packs' && (!isHost() || last?.host !== room.host)) {
    draft = new Set(room.packs)
    if (last?.host !== room.host) show('packs')
    else updatePacks()
  }
  if (last?.phase === 'play' && room?.phase === 'lobby') toast('有玩家离开，本局取消，战绩不变')
  if (room?.revision !== last?.revision || room?.phase !== 'play' || !allHere()) {
    picking = false
    if (panel === 'confirm') closePanel()
  }
  if (room?.phase === 'play') {
    voteAfter = performance.now() + room.voteDelay
    const waiting = myVote()
    if (panel === 'voting' && !waiting) closePanel()
    if (waiting && (panel !== 'voting' || myVote(last) !== waiting || allHere(last) !== allHere()))
      show('voting')
    const modeChanged = last?.phase === 'play' && last.mode !== room.mode
    if (panel === 'more' && (modeChanged || !wasConnected || allHere(last) !== allHere())) {
      const focusedMode = document.activeElement?.dataset.mode
      show('more')
      if (focusedMode) modal.querySelector('[data-mode="' + focusedMode + '"]').focus()
    } else if (modeChanged && !panel) toast('已切换至' + modeName(room.mode))
    const key = room.code + '-' + room.game + '-' + room.deck.join(',')
    if (key !== boardKey) {
      const saved = get('board')
      boardKey = key
      excluded = new Set(saved?.key === key ? saved.excluded : [])
    }
    cooldown = room.cooldown ? Date.now() + room.cooldown : 0
  }
  render()
  if (invite && /^\d{4}$/.test(invite)) {
    if (!room) {
      send('join', { code: invite })
      invite = null
    } else if (room.code === invite) invite = null
    else if (panel !== 'switch') show('switch')
  }
  if (!initialized) {
    initialized = true
    if (!room && firstAction) send(firstAction.type, firstAction.data)
    firstAction = null
  }
  if (!wasConnected && panel === 'history') send('history')
}
function receive(event) {
  const msg = JSON.parse(event.data)
  if (msg.type === 'state') sync(msg)
  if (msg.type === 'error') {
    if (pending) {
      pending = false
      render()
    }
    if (modal.open) {
      modal.querySelector('.problem')?.remove()
      const el = document.createElement('p')
      el.className = 'problem'
      el.textContent = msg.message
      modal.append(el)
    } else toast(msg.message)
  }
  if (msg.type === 'history' && panel === 'history') {
    records = msg.items
    show('history')
  }
  if (msg.type === 'wrong') {
    excluded.add(msg.card)
    remember()
    toast('不是' + names[msg.card] + (msg.lives ? '，还剩 ' + msg.lives + ' 次机会' : '，本局机会已用完'))
  }
}
function connect() {
  clearTimeout(retry)
  if (paused || (socket && socket.readyState <= 1)) return
  const url = new URL('./ws', location.href)
  url.protocol = location.protocol === 'https:' ? 'wss:' : 'ws:'
  const ws = (socket = new WebSocket(url))
  const timer = setTimeout(() => {
    if (!connected) ws.close()
  }, 11000)
  ws.onopen = () => ws.send(JSON.stringify({ type: 'hello', id, name: me.name, avatar: me.avatar }))
  ws.onmessage = (e) => {
    if (ws === socket) {
      clearTimeout(timer)
      receive(e)
    }
  }
  ws.onclose = (e) => {
    clearTimeout(timer)
    if (ws !== socket) return
    connected = false
    pending = false
    picking = false
    if (panel === 'confirm' || panel === 'voting') closePanel()
    if (panel === 'more') show('more')
    render()
    firstAction = null
    if (e.code === 4001 || e.code === 4003) {
      paused = e.code
      show('paused')
      return
    }
    retry = setTimeout(connect, Math.min(750 * 2 ** attempts++, 9000))
  }
}
setInterval(() => {
  if (room?.phase === 'play' && cooldown && !picking) {
    const row = app.querySelector('.guessRow')
    const html = guessButton()
    if (row.innerHTML !== html) row.innerHTML = html
    if (Date.now() >= cooldown) cooldown = 0
  }
}, 300)
if (invite) history.replaceState(null, '', location.pathname)
window.addEventListener('online', connect)
window.addEventListener('pageshow', connect)
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) connect()
})
render()
connect()
