import { mkdir, writeFile } from 'node:fs/promises'
import { withBrowser, settle } from '../../scripts/browser.js'

const samples = Number(process.env.SAMPLES || 20)
if (!Number.isInteger(samples) || samples < 10) throw new Error('SAMPLES must be an integer >= 10')
await mkdir('artifacts', { recursive: true })
await withBrowser(async (open, browser) => {
  const page = await open(960, 540)
  await page.addStyleTag({ content: '#viewer {position:fixed; inset:0; min-height:0; border:0; z-index:10}' })
  const results = []
  for (const [width, height] of [[960, 540], [390, 844]]) {
    await page.setViewportSize({ width, height })
    await settle(page)
    const run = await page.evaluate(async count => {
      const canvas = document.querySelector('#canvas-host canvas')
      const gl = canvas.getContext('webgl2')
      const info = gl.getExtension('WEBGL_debug_renderer_info')
      const gpu = info && gl.getParameter(info.UNMASKED_RENDERER_WEBGL)
      const orbit = document.querySelector('#orbit')
      const frame = () => new Promise(resolve => requestAnimationFrame(() => resolve(performance.now())))
      orbit.click()
      for (let i = 0; i < 5; i++) await frame()
      const start = await frame()
      let previous = start
      const ms = []
      for (let i = 0; i < count; i++) {
        const now = await frame()
        ms.push(+(now - previous).toFixed(2))
        previous = now
      }
      orbit.click()
      const sorted = [...ms].sort((a, b) => a - b)
      return {
        gpu, width: canvas.width, height: canvas.height, samples: count, warmup: 5,
        fps: +(1000 * count / (previous - start)).toFixed(3),
        p95Ms: sorted[Math.ceil(.95 * count) - 1],
        usedJSHeapBytes: performance.memory?.usedJSHeapSize ?? null, frameMs: ms,
      }
    }, samples)
    results.push(run)
    console.log(run)
  }
  await writeFile('artifacts/benchmark.json', JSON.stringify({ browser, results }, null, 2) + '\n')
})
