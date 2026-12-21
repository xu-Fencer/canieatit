// Browser tests start on an unused loopback port and keep their profiles in RAM.
// A URL is optional for explicitly targeting an isolated staging instance.
const { once } = require('node:events')
const { mkdirSync } = require('node:fs')
const { resolve } = require('node:path')
const { chromium, webkit } = require('playwright')

const output = resolve(__dirname, '..', 'test-results')
mkdirSync(output, { recursive: true })

async function withBrowser({ url, useWebkit = false }, run) {
  const engine = useWebkit ? webkit : chromium
  const executablePath = useWebkit ? process.env.WEBKIT : process.env.CHROMIUM
  const browser = await engine.launch({ executablePath })
  let app
  try {
    if (!url) {
      const { createTableServer } = await import('../server.mjs')
      app = createTableServer({ dbPath: ':memory:', production: false })
      app.server.listen(0, '127.0.0.1')
      await once(app.server, 'listening')
      url = 'http://127.0.0.1:' + app.server.address().port + '/'
    }
    await run(browser, new URL(url))
  } finally {
    // Close pages first so reconnecting clients and speculative HTTP
    // connections cannot hold the server open during teardown.
    try {
      await browser.close()
    } finally {
      if (app) await new Promise((resolve) => app.close(resolve))
    }
  }
}

module.exports = { withBrowser, output }
