import { chromium } from 'playwright-core'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import { settle } from '../../scripts/browser.js'

const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,
  args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
try {
  const page=await browser.newPage({viewport:{width:640,height:360},offline:true,reducedMotion:'reduce'})
  const failures=[]
  page.setDefaultTimeout(180000)
  page.on('pageerror',e=>failures.push(e.message))
  page.on('console',m=>{if(m.type()==='error') failures.push(m.text())})
  page.on('request',r=>{if(r.url().startsWith('http')) failures.push(r.url())})
  await page.goto(pathToFileURL('artifacts/c12/THUni-Offline.html').href)
  await page.waitForSelector('#status',{state:'hidden'})
  await page.waitForSelector('[data-view="face"]:enabled')
  for (const [mode,view] of [['full','overview'],['balanced','flank'],['economy','deck'],['auto','face'],['auto','overview']]) {
    await page.evaluate(([mode,view])=>{
      const select=document.getElementById('quality')
      select.value=mode
      select.dispatchEvent(new Event('change'))
      document.querySelector('[data-view="'+view+'"]').click()
    },[mode,view])
    await settle(page)
    const level=await page.textContent('#detail-level')
    assert.ok(mode==='full'?level==='Hình học gốc':level.startsWith('LOD'))
    console.log(mode,view,level)
  }
  assert.deepEqual(failures,[])
} finally {
  await browser.close()
}
