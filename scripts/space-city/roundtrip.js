// Run after building all four offline pages.
import {copyFile,mkdir} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const version=process.argv.includes('--s16')?'S16':'S12'
const dir='artifacts/space-city/offline'
await mkdir(dir,{recursive:true})
for(const path of ['c12/THUni-Offline.html','interior/THUni-Interior-2D.html',
  'interior/THUni-Interior-3D.html','space-city/THUni-MkIV-'+version+'.html']){
  await copyFile('artifacts/'+path,dir+'/'+path.split('/').at(-1))
}
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,
  args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
try{
  const p=await b.newPage({offline:true,viewport:{width:1300,height:780}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(pathToFileURL(dir+'/THUni-MkIV-'+version+'.html').href+'#inspect')
  await p.locator('[data-do="tab5"]').click()
  await p.locator('[data-do="save"]').click()
  const before=await p.evaluate(()=>cityInspect.state)
  const links=p.locator('#drawer a')
  assert.equal(await links.count(),3)
  for(let i=0;i<3;i++){
    const [old]=await Promise.all([p.waitForEvent('popup'),links.nth(i).click()])
    old.on('pageerror',e=>errors.push(e.message))
    await old.waitForLoadState('load')
    if(i===0){
      await old.waitForSelector('#open-interior')
      await old.evaluate(()=>document.querySelector('#next').click())
      await old.waitForFunction(()=>+document.querySelector('#timeline').value===1)
      await old.evaluate(()=>document.querySelector('#exit').click())
    }else await old.waitForFunction(()=>document.getElementById('app').childElementCount>0)
    console.log(await old.title())
    await old.close()
    await p.bringToFront()
    assert.deepEqual(await p.evaluate(()=>cityInspect.state),before)
  }
  await p.locator('[data-do="hour"]').click()
  await p.locator('[data-do="load"]').click()
  assert.deepEqual(await p.evaluate(()=>cityInspect.state),before)
  assert.deepEqual(errors,[])
  console.log('S11 · giữ nguyên phiên qua ba trang và nạp lại')
}finally{await b.close()}
