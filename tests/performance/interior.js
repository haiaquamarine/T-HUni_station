import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'

const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,
  args:['--enable-unsafe-swiftshader','--enable-precise-memory-info','--disable-dev-shm-usage']})
const dir='artifacts/interior/i11/'
const report={browser:browser.version(),source:'offline',deviceScaleFactor:1,profiles:[]}
await mkdir(dir,{recursive:true})
try{
  for(const [width,height] of [[1100,650],[390,844]]){
    const p=await browser.newPage({viewport:{width,height},offline:true,hasTouch:width<650})
    const errors=[]
    p.on('pageerror',e=>errors.push(e.message))
    await p.goto(pathToFileURL('artifacts/interior/THUni-Interior-3D.html').href)
    const canvas=p.locator('#walk-host canvas')
    await canvas.waitFor({timeout:120000})
    const profile=await canvas.evaluate(c=>{
      const gl=c.getContext('webgl2')
      const ext=gl.getExtension('WEBGL_debug_renderer_info')
      return {renderer:ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),
        viewport:[innerWidth,innerHeight],pixels:[c.width,c.height],loadMs:Math.round(performance.now()),runs:[]}
    })
    report.profiles.push(profile)
    for(const place of ['F01-L02-R01','K10-L02','A1P-L01']){
      const run=await canvas.evaluate(async(c,place)=>{
        const root=c.getRootNode()
        const raf=()=>new Promise(ok=>requestAnimationFrame(()=>ok(performance.now())))
        const select=id=>{
          const choice=root.getElementById('place')
          choice.value=id
          choice.dispatchEvent(new Event('change'))
          if(!c.dataset.sector.startsWith(id))throw Error(c.dataset.sector+' instead of '+id)
        }
        select(place)
        const stats=()=>{
          const [calls,triangles,textures,geometries]=c.dataset.frame.split(',').map(Number)
          return {calls,triangles,textures,geometries,heapBytes:performance.memory.usedJSHeapSize}
        }
        await raf()
        const times=[]
        const start=await raf()
        let last=start
        c.dispatchEvent(new KeyboardEvent('keydown',{code:'ArrowRight'}))
        while(last-start<30000){
          const now=await raf()
          times.push(now-last);last=now
        }
        c.dispatchEvent(new KeyboardEvent('keyup',{code:'ArrowRight'}))
        times.sort((a,b)=>a-b)
        return {place,ms:Math.round(last-start),frames:times.length,
          fps:+(1000*times.length/(last-start)).toFixed(2),
          p95ms:+times[Math.ceil(times.length*.95)-1].toFixed(2),...stats()}
      },place)
      console.log(width,run)
      assert.ok(run.frames>1&&run.ms>=30000)
      profile.runs.push(run)
    }
    profile.cycles=await canvas.evaluate(async c=>{
      const root=c.getRootNode(),choice=root.getElementById('place')
      const cycles=[]
      for(let i=0;i<10;i++){
        const loop=[]
        for(const id of ['K10-L02','F01-L02-R01']){
          const start=performance.now()
          choice.value=id
          choice.dispatchEvent(new Event('change'))
          if(!c.dataset.sector.startsWith(id))throw Error(c.dataset.sector)
          // Force completion before comparing the same sector after a round trip.
          c.getContext('webgl2').finish()
          await new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)))
          const [calls,triangles,textures,geometries]=c.dataset.frame.split(',').map(Number)
          loop.push({id,ms:Math.round(performance.now()-start),calls,triangles,textures,geometries,
            heapBytes:performance.memory.usedJSHeapSize})
        }
        cycles.push(loop)
      }
      return cycles
    })
    for(const row of profile.cycles)for(const [i,item] of row.entries()){
      assert.equal(item.textures,profile.cycles[0][i].textures)
      assert.equal(item.geometries,profile.cycles[0][i].geometries)
    }
    assert.deepEqual(errors,[])
    await p.close()
    await writeFile(dir+'performance.json',JSON.stringify(report,null,2)+'\n')
  }
}finally{await browser.close()}
