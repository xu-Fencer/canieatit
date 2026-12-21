// node test/ui.cjs [base URL] [2|3|4] [webkit]
// Each seat uses a fresh browser context. Run against a test database by default.
const assert = require('node:assert/strict')
const { EventEmitter } = require('node:events')
const { join } = require('node:path')
const { withBrowser, output } = require('./browser.cjs')

const args = process.argv.slice(2).filter((arg) => arg !== 'webkit')
const url = /^https?:\/\//i.test(args[0]) ? args.shift() : undefined
const useWebkit = process.argv.includes('webkit')
const sizes = args.length ? args.map(Number) : [2, 3, 4]
const timeout = 20000
const viewports = [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
  { width: 844, height: 390 },
  { width: 360, height: 740 },
]
const action = (p, key) => p.locator(`[data-act="${key}"]:visible`).last()
const tile = (p, id) => p.locator(`[data-card="${id}"]:visible`).last()
const phase = (p, name) => p.locator(`[data-phase="${name}"]`).first().waitFor({ state: 'attached' })
const click = (p, locator) => (p.mobile ? locator.tap() : locator.click())
const act = (p, key) => click(p, action(p, key))

// Wait for the actual server acknowledgement before the next UI action, including
// seat changes and votes. All actions go through the page, never a test socket.
function observe(page, i, errors) {
  const changes = new EventEmitter()
  page.sentVotes = 0
  page.on('websocket', (ws) =>
    ws.on('framesent', ({ payload }) => {
      if (JSON.parse(payload.toString()).type === 'vote') page.sentVotes++
    }),
  )
  const warn = (msg) => errors.push(`seat ${i + 1}: ${msg}`)
  page.on('pageerror', (e) => warn(e.message))
  page.on('response', (r) => {
    if (r.status() >= 400) warn(`${r.status()} ${r.url()}`)
  })
  page.on('websocket', (ws) =>
    ws.on('framereceived', ({ payload }) => {
      const message = JSON.parse(payload.toString())
      if (message.type === 'error') warn(message.message)
      page[message.type + 'Message'] = message
      changes.emit('change')
    }),
  )
  page.until = (description, check) =>
    new Promise((resolve, reject) => {
      const timer = setTimeout(
        () => finish(Error(`seat ${i + 1} timed out waiting for ${description}`)),
        timeout,
      )
      function finish(e) {
        clearTimeout(timer)
        changes.off('change', test)
        if (e) reject(e)
        else resolve()
      }
      function test() {
        try {
          if (check(page.stateMessage?.room)) finish()
        } catch (e) {
          finish(e)
        }
      }
      changes.on('change', test)
      test()
    })
}

async function run(browser, base, size) {
  const pages = []
  const errors = []
  const prefix = join(output, `${useWebkit ? 'wk-' : ''}table-${size}-`)
  const turn = size !== 3
  const all = (fn) => Promise.all(pages.map(fn))
  const everyRoom = (description, check) => all((p) => p.until(description, check))
  const snap = async (p, stage) => {
    await p.evaluate(() => document.fonts.ready)
    await p.screenshot({ path: prefix + stage + '.png', animations: 'disabled' })
    const excess = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)
    assert.ok(excess <= 1, `${stage} overflows horizontally by ${excess}px`)
  }
  try {
    for (let i = 0; i < size; i++) {
      const mobile = i !== 0
      const p = await browser.newPage({
        viewport: viewports[i],
        isMobile: mobile,
        hasTouch: mobile,
        deviceScaleFactor: 1,
      })
      pages.push(p)
      p.mobile = mobile
      p.setDefaultTimeout(timeout)
      if (process.env.TEST_IDS) {
        const id = require('node:crypto').randomUUID()
        require('node:fs').appendFileSync(process.env.TEST_IDS, id + '\n', { mode: 0o600 })
        await p.addInitScript((testId) => {
          if (!localStorage.getItem('canieatit:id'))
            localStorage.setItem('canieatit:id', JSON.stringify(testId))
        }, id)
      }
      observe(p, i, errors)
    }
    const [host, guest] = pages
    const visit = async (p, url) => p.goto(String(url), { waitUntil: 'load', timeout: 45000 })
    await Promise.all(
      [host, guest].map(async (p) => {
        await visit(p, base)
        await phase(p, 'home')
        await p.until('initial profile', () => p.stateMessage?.me)
      }),
    )
    await snap(host, 'home')
    await snap(guest, 'home-phone')
    await act(host, 'profile')
    await action(host, 'save').waitFor()
    await snap(host, 'profile')
    await act(host, 'save')
    await act(host, 'create')
    await phase(host, 'lobby')
    const code = await host.locator('[data-code]').first().getAttribute('data-code')
    assert.match(code, /^\d{4}$/)
    await act(host, 'packs')
    assert.equal(await host.locator('[data-pack][aria-pressed=true]').count(), 8)
    await snap(host, 'packs')
    await act(host, 'toggleAll')
    assert.ok(await action(host, 'applyPacks').isDisabled())
    if (turn) {
      await act(host, 'toggleAll')
      await act(host, 'applyPacks')
      await host.locator('[data-mode="turn"]').click()
      await host.until('turn mode', (r) => r?.mode === 'turn')
    } else {
      await host.locator('[data-pack="0"]').click()
      await act(host, 'applyPacks')
      await host.until('one pack', (r) => r?.packs.length === 1 && r.packs[0] === 0)
    }
    await snap(host, 'lobby')
    await act(guest, 'join')
    await guest.locator('input[name=code]').fill(code)
    await snap(guest, 'join-phone')
    await act(guest, 'enter')
    await phase(guest, 'lobby')
    await guest.until('initial seat', (r) => r?.self === 1)
    for (const seat of [3, 1]) {
      await click(guest, guest.locator(`[data-seat="${seat}"]`))
      await guest.until('switch seat', (r) => r?.self === seat)
      await host.until('guest changed seat', (r) => r?.players.some((person) => person.seat === seat))
    }
    const link = new URL(base)
    link.searchParams.set('room', code)
    for (const p of pages.slice(2)) {
      await visit(p, link)
      await phase(p, 'lobby')
    }
    await everyRoom('everyone seated', (r) => r?.players.length === size)
    await snap(guest, 'lobby-phone')
    await act(guest, 'packs')
    assert.equal(await guest.locator('[data-pack]:disabled').count(), 8)
    await snap(guest, 'packs-phone')
    await act(guest, 'close')
    await act(host, 'start')
    await all((p) => phase(p, 'play'))
    await everyRoom('playing', (r) => r?.phase === 'play')
    const deck = host.stateMessage.room.deck
    assert.equal(deck.length, 24)
    assert.equal(new Set(deck).size, 24)
    assert.ok(deck.every((id) => Number.isInteger(id) && id >= 0 && id < (turn ? 280 : 50)))
    const answers = []
    for (const [i, p] of pages.entries()) {
      const room = p.stateMessage.room
      assert.equal(room.self, i)
      assert.equal(room.mode, turn ? 'turn' : 'free')
      assert.equal(room.players.find((who) => who.seat === i).card, null)
      const cards = await p
        .locator('[data-card]:visible')
        .evaluateAll((nodes) => nodes.map((node) => Number(node.dataset.card)))
      assert.deepEqual(cards, deck)
      for (const { seat, card } of room.players) {
        const answer = await p.locator(`[data-player="${seat}"]`).getAttribute('data-answer')
        assert.equal(answer, i === seat ? '' : String(card))
        const person = p.locator(`[data-player="${seat}"]`)
        assert.equal(await person.locator('.trophy').count(), 1)
        assert.equal(await person.locator('.heart:visible').count(), 3)
        assert.equal(await person.locator('.object:visible').count(), 1)
        if (i === seat) continue
        assert.equal(await person.locator('.object').textContent(), await tile(p, card).textContent())
        assert.ok(deck.includes(card))
        if (answers[seat] !== undefined) assert.equal(answers[seat], card)
        answers[seat] = card
      }
      await snap(p, 'board-' + i)
    }
    assert.equal(new Set(answers).size, size)
    const mark = deck.find((id) => !answers.includes(id))
    const flipped = `[data-card="${mark}"].off`
    await click(guest, tile(guest, mark))
    await guest.locator(flipped).waitFor()
    assert.equal(await host.locator(flipped).count(), 0)
    await guest.setViewportSize(viewports[2])
    await snap(guest, 'rotated')
    const modes = turn ? ['free', 'turn'] : ['turn', 'free']
    await act(guest, 'more')
    await act(host, 'more')
    assert.equal(await guest.locator('dialog [data-mode]:disabled').count(), 2)
    await snap(guest, 'mode-guest')
    await snap(host, 'mode-host')
    for (const mode of modes) {
      await host.locator(`dialog [data-mode="${mode}"]`).click()
      await everyRoom('mode switch', (r) => r?.mode === mode)
      for (const p of [host, guest]) {
        await p.locator(`dialog [data-mode="${mode}"][aria-pressed=true]`).waitFor()
        assert.deepEqual(p.stateMessage.room.deck, deck)
        assert.equal(await p.locator('.votes').count(), mode === 'turn' ? 1 : 0)
        assert.equal(await p.locator('.person.active').count(), mode === 'turn' ? 1 : 0)
      }
      assert.equal(await guest.locator(flipped).count(), 1)
    }
    await act(host, 'close')
    await act(guest, 'close')
    await guest.reload()
    await guest.locator(flipped).waitFor()
    await click(guest, tile(guest, mark))
    await guest.locator(flipped).waitFor({ state: 'hidden' })
    await guest.setViewportSize(viewports[1])
    if (turn) {
      let readyAt = 0
      for (const [direction, round] of [
        ['next', 2],
        ['prev', 1],
      ]) {
        if (Date.now() < readyAt) await new Promise((resolve) => setTimeout(resolve, readyAt - Date.now()))
        const label = direction === 'next' ? '下一轮' : '上一轮'
        const cancelLabel = direction === 'next' ? '取消进入下一轮' : '取消返回上一轮'
        const halo = `[data-act="${direction}"].requested`
        assert.equal(await action(guest, direction).textContent(), label)
        await act(guest, direction)
        await everyRoom('guest initiated', (r) => r?.votes[direction].includes(1))
        await guest.locator('dialog.voting').waitFor()
        assert.equal(await action(guest, 'cancelVote').textContent(), cancelLabel)
        assert.equal(await guest.locator('.requested').count(), 0)
        await snap(guest, 'waiting-' + direction)
        await host.locator(halo).waitFor()
        assert.equal(await host.locator('dialog[open]').count(), 0)
        if (direction === 'next') await click(guest, guest.locator('dialog .x'))
        else await act(guest, 'cancelVote')
        await everyRoom('withdrawn', (r) => !r?.votes[direction].length)
        await all((p) => p.locator('dialog.voting,.requested').waitFor({ state: 'hidden' }))
        await act(host, direction)
        await everyRoom('single vote', (r) => r?.votes[direction].includes(0))
        await host.locator('dialog.voting').waitFor()
        await Promise.all(pages.slice(1).map((p) => p.locator(halo).waitFor()))
        assert.equal(host.stateMessage.room.round, round === 1 ? 2 : 1)
        await snap(guest, 'vote-' + direction)
        if (size === 4) await snap(pages[2], 'halo-' + direction)
        await act(guest, direction)
        await everyRoom('round change', (r) => r?.round === round && r.turn === round - 1)
        await all((p) => p.locator(`[data-round="${round}"]`).first().waitFor({ state: 'attached' }))
        readyAt = Date.now() + 3050
        await all((p) => p.locator('dialog.voting,.requested').waitFor({ state: 'hidden' }))
        if (size === 4 && round === 2) {
          await Promise.all(
            pages.slice(2).map(async (p) => {
              const sent = p.sentVotes
              assert.ok(await action(p, 'next').isEnabled())
              await act(p, 'next')
              assert.equal(p.sentVotes, sent)
              assert.equal(await p.locator('dialog[open],.requested').count(), 0)
            }),
          )
        }
        if (size === 4 && round === 2) {
          await act(guest, 'guess')
          await click(guest, tile(guest, mark))
          await act(guest, 'confirm')
          await everyRoom('hearts after turn miss', (r) => r?.players[1].lives === 2)
        }
        if (size === 4) {
          await all((p) => p.locator('[data-player="1"] [data-lives="2"] .heart.empty').waitFor())
          await snap(pages[2], 'turn-hearts-' + round)
          await snap(guest, 'turn-portrait-' + round)
        }
      }
    } else {
      assert.equal(await action(host, 'next').count(), 0)
      await act(guest, 'guess')
      await click(guest, tile(guest, mark))
      await act(guest, 'confirm')
      await guest.until('wrong guess', () => guest.wrongMessage?.card === mark)
      await everyRoom('shared lives', (r) => r?.players[1].lives === 2)
      for (const p of pages) {
        await p.locator('[data-player="1"] .heart.empty').waitFor()
        assert.equal(await p.locator('[data-player="1"] .heart:not(.empty)').count(), 2)
      }
      await snap(guest, 'lost-heart')
      await snap(pages[2], 'others-heart')
      if (process.env.CHECK_COOLDOWN) {
        for (const lives of [1, 0]) {
          assert.ok(await action(guest, 'guess').isDisabled())
          await guest.locator('[data-act=guess]:enabled').waitFor({ timeout: 25000 })
          const next = await guest
            .locator('.tile:not(.off)')
            .evaluateAll(
              (tiles, answers) => tiles.map((t) => +t.dataset.card).find((n) => !answers.includes(n)),
              answers,
            )
          await act(guest, 'guess')
          await click(guest, tile(guest, next))
          await act(guest, 'confirm')
          await everyRoom('heart spent', (r) => r?.players[1].lives === lives)
          await all((p) => p.locator(`[data-player="1"] [data-lives="${lives}"]`).waitFor())
        }
        await guest.reload()
        await guest.locator('[data-player="1"] [data-lives="0"]').waitFor()
        assert.ok(await action(guest, 'guess').isDisabled())
        await snap(guest, 'no-hearts')
        await host.until('rejoined', (r) => r?.players[1].online)
      }
    }
    await act(host, 'guess')
    await click(host, tile(host, answers[0]))
    await action(host, 'confirm').waitFor()
    await snap(host, 'confirm')
    await act(host, 'confirm')
    await all((p) => phase(p, 'end'))
    await everyRoom('winner', (r) => r?.winner === 0)
    await snap(host, 'end')
    await snap(guest, 'end-phone')
    for (const [i, p] of pages.entries()) {
      assert.equal(p.stateMessage.me.games, 1)
      assert.equal(p.stateMessage.me.wins, i === 0 ? 1 : 0)
    }
    if (size === 2) {
      await act(host, 'again')
      await all((p) => phase(p, 'play'))
      await everyRoom('second game', (r) => r?.game === 2)
      assert.equal(host.stateMessage.room.players.find((who) => who.seat === 0).wins, 1)
      await act(host, 'more')
      await act(host, 'leave')
      await act(host, 'confirmLeave')
    } else {
      await act(host, 'home')
    }
    await phase(host, 'home')
    await host.reload()
    await phase(host, 'home')
    await act(host, 'history')
    await host.until('saved history', () => host.historyMessage?.items.length)
    const item = host.historyMessage.items[0]
    assert.equal(item.won, true)
    assert.equal(item.count, size)
    assert.equal(item.card, answers[0])
    await snap(host, 'history')
    assert.deepEqual(errors, [])
    console.log(`${size} players passed (${useWebkit ? 'WebKit' : 'Chromium'}). Screenshots: ${prefix}*.png`)
  } catch (e) {
    console.error(errors)
    await Promise.allSettled(pages.map((p, i) => snap(p, 'failed-' + i)))
    throw e
  } finally {
    await all((p) => p.context().close())
  }
}

async function main() {
  assert.ok(
    sizes.every((n) => [2, 3, 4].includes(n)),
    'Specify 2, 3 or 4 players',
  )
  await withBrowser({ url, useWebkit }, async (browser, base) => {
    for (const size of sizes) await run(browser, base, size)
  })
}
main().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
