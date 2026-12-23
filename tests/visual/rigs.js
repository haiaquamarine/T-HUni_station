import { mkdir,writeFile,readFile } from 'node:fs/promises'
import { withBrowser, settle, exportPNG } from '../../scripts/browser.js'
import { modes } from '../../src/lighting/modes.js'
import { compare } from './compare.js'
import assert from 'node:assert/strict'

const dir = 'artifacts/lighting'
await mkdir(dir,{recursive:true})
await withBrowser(async(open,browser)=>{
  const page = await open(640,360)
  const click = id=>page.locator('#'+id).evaluate(el=>el.click())
  await page.addStyleTag({content:'#viewer{position:fixed;inset:0;min-height:0;border:0;z-index:10}'})
  await settle(page)
  const results = {}
  for (const id of [...Object.keys(modes),'clay','lite']) {
    if (id==='lite') await click('clay')
    const start = performance.now()
    if (id==='clay'||id==='lite') await click(id)
    else await page.locator('#light').evaluate((el,x)=>{el.value=x;el.dispatchEvent(new Event('change'))},id)
    await settle(page)
    await exportPNG(page,'overview',dir+'/'+id+'.png')
    results[id] = Math.round(performance.now()-start)
    console.log(id,results[id])
  }
  await click('lite')
  await page.locator('#light').evaluate(el=>{el.value='cinema';el.dispatchEvent(new Event('change'))})
  const frame = 'mk2-03720'
  await page.locator('#timeline').evaluate(el=>{el.value=3720;el.dispatchEvent(new Event('input'))})
  await settle(page)
  for (const path of ['sharp','sampled','restored']) {
    if (path!=='sharp') await click('lens')
    await exportPNG(page,frame,dir+'/'+path+'.png')
  }
  const sharp = await readFile(dir+'/sharp.png')
  const lens = compare(sharp,await readFile(dir+'/sampled.png'))
  assert.ok(lens.different>0)
  assert.ok(compare(sharp,await readFile(dir+'/restored.png')).pass)
  await writeFile(dir+'/results.json',JSON.stringify({browser,switchSettleExportMs:results,lens},null,2)+'\n')
})
