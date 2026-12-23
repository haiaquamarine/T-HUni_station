import { chromium } from 'playwright-core'
import { preview } from 'vite'
import { resolve } from 'node:path'
import assert from 'node:assert/strict'

// Exercise the production bundle over loopback, without any hooks in the viewer.
export async function withBrowser(run) {
  const server = await preview({
    build: { outDir: resolve(process.env.VIEWER_DIST || 'dist') },
    preview: { host: '127.0.0.1', port: 4183, open: false },
  })
  let browser
  try {
    browser = await chromium.launch({
      executablePath: process.env.CHROMIUM_PATH || undefined,
      args: ['--enable-unsafe-swiftshader', '--disable-dev-shm-usage', '--enable-precise-memory-info'],
    })
    const url = server.resolvedUrls.local[0]
    const errors = []
    const open = async (width, height, options = {}, init) => {
      const page = await browser.newPage({
        viewport: { width, height }, deviceScaleFactor: 1, reducedMotion: 'reduce', ...options,
      })
      page.setDefaultTimeout(180000)
      page.on('pageerror', e => errors.push(e.message))
      page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
      page.on('response', r => { if (r.status() >= 400) errors.push(r.url()) })
      if (init) await page.addInitScript(init)
      await page.goto(url)
      await page.waitForFunction(() => document.querySelector('#status')?.hidden || document.querySelector('#status')?.textContent.includes('Không thể'))
      assert.ok(await page.isHidden('#status'),errors.join(' | '))
      await page.waitForSelector('[data-view="face"]:enabled')
      return page
    }
    await run(open, browser.version())
    assert.deepEqual(errors, [])
  } finally {
    await browser?.close()
    await server.close()
  }
}

export async function settle(page) {
  await page.evaluate(() => new Promise(resolve =>
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()))))
}

export async function exportPNG(page, name, path) {
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.locator('#capture').evaluate(button => button.click()),
  ])
  assert.equal(download.suggestedFilename(), 'T-HUni-' + name + '.png')
  await download.saveAs(path)
}
