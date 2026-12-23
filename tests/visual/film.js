import { mkdir } from 'node:fs/promises'
import { withBrowser,settle,exportPNG } from '../../scripts/browser.js'
import { cuts, duration, fps } from '../../src/cinematic/sequence.js'

const dir = 'artifacts/storyboard'
await mkdir(dir,{recursive:true})
await withBrowser(async open=>{
  const page = await open(640,360)
  await page.addStyleTag({content:'#viewer{position:fixed;inset:0;min-height:0;border:0;z-index:10}'})
  for (const {start,index} of cuts) {
    if (process.env.SCENES && !process.env.SCENES.split(',').includes(String(index+1))) continue
    const end = (cuts[index+1]?.start ?? duration)-1/fps
    for (const t of [start,(start+end)/2,end]) {
      const frame = Math.round(t*fps)
      await page.locator('#timeline').evaluate((el,f)=>{
        el.value=f
        el.dispatchEvent(new Event('input'))
      },frame)
      await settle(page)
      const name = 'mk2-'+String(frame).padStart(5,'0')
      await exportPNG(page,name,dir+'/'+name+'.png')
      console.log(name)
    }
  }
})
