import { withBrowser, settle } from '../../scripts/browser.js'
import { writeFile, mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'

const out = process.env.PROFILE || 'artifacts/c11/profile.json'
await mkdir('artifacts/c11',{recursive:true})

// Same observation points on the original bundle and on Mk.II. No readPixels
// or gl.finish in the timing loop. CPU callback includes driver backpressure.
function observe() {
  const log = window.sample = {calls:0,triangles:0,textures:0,frames:[],gpu:[]}
  const proto = WebGL2RenderingContext.prototype
  for (const name of ['drawArrays','drawElements','drawElementsInstanced','drawArraysInstanced','createTexture','deleteTexture']) {
    const original = proto[name]
    proto[name] = function(...args) {
      if (name.endsWith('Texture')) log.textures += name==='createTexture'?1:-1
      else {
        log.calls++
        if (args[0]===this.TRIANGLES) log.triangles += args[name.includes('Arrays')?2:1]*(name.endsWith('Instanced')?args.at(-1):1)/3
      }
      return original.apply(this,args)
    }
  }
  const raf = window.requestAnimationFrame.bind(window)
  const queue = []
  window.requestAnimationFrame = callback => raf(t => {
    const gl = document.querySelector('#canvas-host canvas')?.getContext('webgl2')
    if (!gl) return callback(t)
    const ext = gl.getExtension('EXT_disjoint_timer_query_webgl2')
    if (ext) {
      const disjoint = gl.getParameter(ext.GPU_DISJOINT_EXT)
      while (queue.length && (disjoint || gl.getQueryParameter(queue[0].q,gl.QUERY_RESULT_AVAILABLE))) {
        const {q,at} = queue.shift()
        if (!disjoint) log.gpu.push({at,ms:gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6})
        gl.deleteQuery(q)
      }
    }
    const q = ext && queue.length<16 && gl.createQuery()
    if (q) gl.beginQuery(ext.TIME_ELAPSED_EXT,q)
    const {calls,triangles} = log
    const at = performance.now()
    callback(t)
    const cpu = performance.now()-at
    if (q) {
      gl.endQuery(ext.TIME_ELAPSED_EXT)
      if (calls!==log.calls) queue.push({q,at})
      else gl.deleteQuery(q)
    }
    if (calls!==log.calls) log.frames.push({at,cpu,calls:log.calls-calls,triangles:log.triangles-triangles})
  })
}

await withBrowser(async(open,browser)=>{
  const report = {browser,runs:[]}
  const save = () => writeFile(out,JSON.stringify(report,null,2)+'\n')
  for (let trial=0;trial<3;trial++) {
    const page = await open(640,360,{},observe)
    const run = await page.evaluate(() => {
      const gl = document.querySelector('canvas').getContext('webgl2')
      const ext = gl.getExtension('WEBGL_debug_renderer_info')
      return {readyMs:performance.now(),firstSubmitMs:sample.frames[0]?.at,
        device:ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),
        gpuTimer:!!gl.getExtension('EXT_disjoint_timer_query_webgl2')}
    })
    report.runs.push(run)
    await page.addStyleTag({content:'#viewer{position:fixed;inset:0;min-height:0;border:0;z-index:10}'})
    await page.evaluate(mode=>{
      const q = document.querySelector('#quality')
      if (q) { q.value=mode; q.dispatchEvent(new Event('change')) }
    },process.env.QUALITY || 'auto')
    await settle(page)
    for (const mode of ['idle','orbit','film']) {
      run[mode] = await page.evaluate(async mode=>{
        const el = id=>document.getElementById(id)
        const frame = ()=>new Promise(resolve=>requestAnimationFrame(()=>resolve(performance.now())))
        const heap = ()=>performance.memory?.usedJSHeapSize
        const mean = values=>values.length?values.reduce((a,b)=>a+b,0)/values.length:null
        if (mode==='orbit') el('orbit').click()
        if (mode==='film') {
          el('shot').value='155'
          el('shot').dispatchEvent(new Event('change'))
          el('play').click()
        }
        await frame()
        await frame()
        const initialHeap = heap()
        const start = performance.now()
        let end
        do { end = await frame() } while (end-start<30000)
        const rows = sample.frames.filter(x=>x.at>=start && x.at<=end)
        const times = rows.slice(1).map((r,i)=>r.at-rows[i].at).sort((a,b)=>a-b)
        const seconds = (end-start)/1000
        const canvas = document.querySelector('canvas')
        const result = {seconds,width:canvas.width,height:canvas.height,dpr:devicePixelRatio,
          initialHeap,heap:heap(),textures:sample.textures,frames:rows.length,
          fps:rows.length/seconds,p95Ms:times[Math.ceil(times.length*.95)-1]??null,
          cpuMs:mean(rows.map(r=>r.cpu)),calls:mean(rows.map(r=>r.calls)),triangles:mean(rows.map(r=>r.triangles)),
          gpuMs:mean(sample.gpu.filter(x=>x.at>=start && x.at<=end).map(x=>x.ms))}
        if (mode==='orbit') el('orbit').click()
        if (mode==='film') el('exit').click()
        return result
      },mode)
      console.log(trial,mode,run[mode])
      if (mode!=='idle') assert.ok(run[mode].frames>1)
      await save()
    }
    if (trial===2) {
      report.cycles = await page.evaluate(async()=>{
        const frames = []
        const draw = () => new Promise(resolve=>requestAnimationFrame(resolve))
        for(let i=0;i<10;i++) {
          for(const view of ['deck','overview']) {
            document.querySelector('[data-view="'+view+'"]').click()
            await draw()
            await draw()
            frames.push({view,heap:performance.memory?.usedJSHeapSize,textures:sample.textures})
          }
        }
        return frames
      })
      await save()
    }
    await page.close()
  }
})
