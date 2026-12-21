const assert = require('node:assert/strict')
const { join } = require('node:path')
const { withBrowser, output } = require('./browser.cjs')
const sizes = [
  [320, 568],
  [360, 640],
  [375, 812],
  [568, 320],
  [667, 315],
  [740, 310],
  [844, 320],
  [1024, 768],
  [768, 1024],
  [1366, 768],
]
async function run(browser, url) {
  const base = url.href
  const p = await browser.newPage({
    viewport: { width: 375, height: 812 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'reduce',
  })
  p.setDefaultTimeout(20000)
  const act = (name) =>
    p
      .locator('[data-act="' + name + '"]:visible')
      .last()
      .tap()
  const wait = async (selector) => p.waitForSelector(selector, { timeout: 8000 })
  const check = async (section) => {
    console.log('Checking layout:', section)
    await p.evaluate(() => document.fonts.ready)
    for (const [width, height] of sizes) {
      await p.setViewportSize({ width, height })
      const bounds = await p.evaluate(() => {
        const phase = document.querySelector('[data-phase]')
        const clipped = [
          ...document.querySelectorAll('button,.person,.playerName,.roundHead,.vote,.deck'),
        ].filter((el) => el.scrollWidth > el.clientWidth + 2 || el.scrollHeight > el.clientHeight + 2)
        return {
          excess: phase.scrollHeight - phase.clientHeight,
          overflow: clipped.map((el) => el.className),
          width: document.documentElement.scrollWidth - innerWidth,
        }
      })
      if (bounds.width > 0 || bounds.overflow.length || bounds.excess > 0)
        console.log(section, width, height, bounds)
      assert.equal(bounds.width, 0)
      if (section === 'play') assert.ok(bounds.excess < 2)
      if ([320, 568, 740, 768].includes(width))
        await p.screenshot({ path: join(output, 'eat-' + section + width + '.png') })
    }
  }
  await p.goto(base)
  await wait('.signal:not(.down)')
  await check('home')
  await act('profile')
  await p.locator('[data-avatar="8"]').tap()
  await p.locator('[data-name]').nth(4).tap()
  const nickname = await p.locator('[data-name]').nth(4).textContent()
  await act('save')
  await wait('.account:has-text("' + nickname + '")')
  await p.reload()
  await wait('.signal:not(.down)')
  assert.equal(await p.locator('.account').textContent(), nickname)
  assert.equal(JSON.parse(await p.evaluate(() => localStorage.getItem('canieatit:profile'))).avatar, 8)
  await act('create')
  await wait('.lobby')
  const code = await p.locator('[data-code]').getAttribute('data-code')
  const others = await Promise.all([1, 2, 3].map(() => browser.newPage()))
  for (const guest of others) await guest.goto(base + '?room=' + code)
  await wait('.slot.s3:not(.empty)')
  await p.locator('[data-mode="turn"]').tap()
  await wait('[data-mode="turn"][aria-pressed=true]')
  await check('lobby')
  await act('packs')
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [568, 320],
    [844, 390],
    [1024, 768],
  ]) {
    await p.setViewportSize({ width, height })
    await p.screenshot({ path: join(output, 'eat-packs' + width + '.png') })
    const { right, bottom } = await p
      .locator('[data-act=applyPacks]')
      .evaluate((el) => el.getBoundingClientRect().toJSON())
    assert.ok(right <= width && bottom <= height)
    const overflow = await p.locator('.library').evaluate((el) => el.scrollHeight - el.clientHeight)
    assert.ok(overflow <= 1, 'Expected all themes to fit at ' + width + 'x' + height)
  }
  await act('close')
  await act('start')
  await wait('.game')
  await check('play')
  assert.ok(
    await p
      .locator('.playerName')
      .first()
      .evaluate((el) => getComputedStyle(el).fontFamily.startsWith('Doodle')),
  )
  for (const [action, selector] of [
    ['more', '[data-mode=turn][aria-pressed=true]'],
    ['next', '[data-act=cancelVote]'],
  ]) {
    await act(action)
    await wait('dialog ' + selector)
    for (const [width, height] of sizes) {
      await p.setViewportSize({ width, height })
      const overflow = await p
        .locator('dialog')
        .evaluate((el) => Math.max(el.scrollWidth - el.clientWidth, el.scrollHeight - el.clientHeight))
      assert.ok(overflow <= 1, `${action} dialog overflows by ${overflow}px at ${width}x${height}`)
      if (action === 'next' && width === 568) await p.screenshot({ path: join(output, 'eat-waiting568.png') })
    }
    await act('close')
    await p.locator('dialog').waitFor({ state: 'hidden' })
  }
  await act('guess')
  await p.locator('.tile').first().tap()
  await wait('.confirm')
  await act('close')
  await act('cancel')
  console.log('Layout, profile persistence and cancel passed')
}
withBrowser({}, run).catch((e) => {
  console.error(e)
  process.exitCode = 1
})
