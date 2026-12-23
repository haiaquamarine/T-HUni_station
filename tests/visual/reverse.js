// Retrace C10 shot 8 from the same paused frame IDs, including local texture
// eviction and re-upload. Report C10 metrics and require identical RGB on this device.
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { withBrowser, settle, exportPNG } from '../../scripts/browser.js'
import { fps } from '../../src/cinematic/sequence.js'
import { compare } from './compare.js'

const dir = 'artifacts/c11/reverse'
await mkdir(dir,{recursive:true})
await withBrowser(async (open,browser)=>{
  const page = await open(640,360)
  await page.addStyleTag({content:'#viewer{position:fixed;inset:0;min-height:0;border:0;z-index:10}'})
  assert.equal(await page.inputValue('#quality'),'auto')
  const frames = [155,162,169,173,177,181,185,189,194,199].map(t=>t*fps)
  const results = {}
  for (const direction of ['out','back']) {
    for (const f of direction==='out'?frames:frames.slice().reverse()) {
      await page.locator('#timeline').evaluate((el,frame)=>{
        el.value=frame
        el.dispatchEvent(new Event('input'))
      },f)
      await settle(page)
      const name = 'mk2-'+String(f).padStart(5,'0')
      const level = await page.textContent('#detail-level')
      const path = dir+'/'+direction+'-'+name+'.png'
      await exportPNG(page,name,path)
      if (direction==='out') results[f]={level}
      else {
        assert.equal(results[f].level,level)
        Object.assign(results[f],compare(await readFile(path),await readFile(dir+'/out-'+name+'.png')))
        console.log(f,results[f])
      }
    }
  }
  await writeFile(dir+'/results.json',JSON.stringify({browser,results},null,2)+'\n')
  assert.ok(Object.values(results).every(r=>r.pass && r.mae===0))
})
