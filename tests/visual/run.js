import { views } from '../../scripts/camera-settings.js'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { PNG } from 'pngjs'
import { exportPNG, settle, withBrowser } from '../../scripts/browser.js'
import { compare } from './compare.js'

const capture = process.argv.includes('--capture')
const output = process.env.RENDER_DIR || (capture ? 'artifacts/candidate' : 'artifacts/visual')
await mkdir(output, { recursive: true })

await withBrowser(async (open, browser) => {
  const page = await open(960, 540)
  await page.addStyleTag({ content: '#viewer {position:fixed; inset:0; border:0; min-height:0; z-index:10}' })
  // C10 pixel regression always uses the unmodified geometry. The same
  // tolerances apply to automatic LOD when explicitly requested.
  await page.evaluate(mode=>{
    const quality = document.querySelector('#quality')
    if (!quality) return
    quality.value = mode
    quality.dispatchEvent(new Event('change'))
  },process.env.QUALITY || 'full')
  await settle(page)
  assert.equal(await page.inputValue('#power'), '42')
  const results = {}
  for (const name of process.env.SHOTS?.split(',') ?? views) {
    const button = page.locator('[data-view="' + name + '"]')
    await button.evaluate(el => el.click())
    await settle(page)
    assert.equal(await button.getAttribute('aria-pressed'), 'true')
    const path = output + '/' + name + '.png'
    await exportPNG(page, name, path)
    const bytes = await readFile(path)
    const { width, height } = PNG.sync.read(bytes)
    assert.deepEqual([width, height], [960, 540])
    results[name] = capture ? { width, height } :
      compare(bytes, await readFile((process.argv.includes('--c0') ? 'docs/reference/c0/' : 'docs/reference/c10/') + name + '.png'))
    console.log(name, results[name])
  }
  await writeFile(output + '/results.json', JSON.stringify({ browser, results }, null, 2) + '\n')
  if (!capture) assert.ok(Object.values(results).every(r => r.pass), 'Visual differences detected')
})
