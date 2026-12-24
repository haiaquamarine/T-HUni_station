import assert from 'node:assert/strict'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {preview} from 'vite'
import {PNG} from 'pngjs'
import {pathToFileURL} from 'node:url'

const folder='artifacts/interior/i12/'
await mkdir(folder,{recursive:true})
const combined=await readFile('artifacts/c12/THUni-Offline.html','utf8')
const standalone=await readFile('artifacts/interior/THUni-Interior-3D.html','utf8')
const three=await readFile('node_modules/three/LICENSE','utf8')
const head=await readFile('public/assets/LeePerrySmith-LICENSE.txt','utf8')
assert.ok(combined.includes(head)&&combined.includes(three)&&standalone.includes(three))
const server=await preview({preview:{host:'127.0.0.1',port:4192,open:false}})
const url=server.resolvedUrls.local[0]
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,
  args:['--disable-dev-shm-usage','--enable-unsafe-swiftshader']})
const errors=[],results={browser:browser.version(),licenses:true}
async function open(width,height,offline=false){
  const p=await browser.newPage({viewport:{width,height},hasTouch:width===390,offline,
    reducedMotion:width===390?'reduce':'no-preference'})
  p.setDefaultTimeout(180000)
  p.on('pageerror',err=>errors.push(err.message))
  p.on('request',r=>{if(offline&&r.url().startsWith('http'))errors.push(r.url())})
  return p
}
try{
  for(const phone of [true,false]){
    const p=phone?await open(390,844,true):await open(1100,650)
    await p.goto(phone?pathToFileURL('artifacts/interior/THUni-Interior-3D.html').href:url+'interior-3d.html')
    const ui=p.locator('#walk-host')
    const c=ui.locator('canvas')
    await c.waitFor()
    const timing=await c.evaluate(async el=>{
      const root=el.getRootNode()
      const settle=async action=>{
        const start=performance.now()
        action()
        el.getContext('webgl2').finish()
        await new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)))
        return Math.round(performance.now()-start)
      }
      const idle=await settle(()=>{})
      const closed=await settle(()=>root.getElementById('center').click())
      return {idle,closed}
    })
    const click=id=>ui.locator('#'+id)[phone?'tap':'click']()
    const position=()=>c.getAttribute('data-position')
    const start=await position()
    await ui.locator('#lighting').selectOption('cinema')
    await click('gray')
    assert.equal(await c.getAttribute('data-light'),'cinema')
    assert.equal(await position(),start)
    const [download]=await Promise.all([p.waitForEvent('download'),click('photo')])
    assert.equal(download.suggestedFilename(),'THUni-III-F01-L02-R01-cinema-gray.png')
    const png=PNG.sync.read(await readFile(await download.path()))
    let min=255,max=0
    for(let i=0;i<png.data.length;i+=4){
      const [r,g,b]=png.data.subarray(i,i+3)
      assert.ok(Math.abs(r-g)<=1&&Math.abs(g-b)<=1)
      min=Math.min(r,min);max=Math.max(r,max)
    }
    assert.ok(max-min>120)
    if(phone)await download.saveAs(folder+'phone.png')
    await click('gray')
    await c.scrollIntoViewIfNeeded()
    const box=await c.boundingBox()
    if(phone){
      const finger=await p.context().newCDPSession(p)
      const button=await ui.locator('[data-key=KeyW]').boundingBox()
      await finger.send('Input.dispatchTouchEvent',{type:'touchStart',
        touchPoints:[{x:button.x+button.width/2,y:button.y+button.height/2}]})
      await c.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok()))))
      await finger.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    }else{
      const x=box.x+box.width/2,y=box.y+box.height/2
      await p.mouse.move(x,y)
      await p.mouse.down()
      await p.mouse.move(x+94,y+40)
      await p.mouse.up()
      await p.keyboard.down('w')
      await c.evaluate(el=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok()))))
      await p.keyboard.up('w')
    }
    assert.notEqual(await position(),start)
    const before=await position()
    await ui.locator('#target').fill('INVALID')
    await ui.locator('#target').press('Enter')
    assert.equal(await position(),before)
    assert.match(await ui.locator('#message').innerText(),/Không tìm thấy/)
    await ui.locator('#place').selectOption('K10-L02')
    assert.equal(await c.getAttribute('data-light'),'cinema')
    timing.train=await c.evaluate(async el=>{
      const start=performance.now()
      el.getRootNode().getElementById('arrival').click()
      el.getContext('webgl2').finish()
      await new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)))
      return Math.round(performance.now()-start)
    })
    assert.match(await ui.locator('#clock').innerText(),/5 s/)
    await ui.locator('#lighting').selectOption('night')
    assert.equal(await c.getAttribute('data-light'),'night')
    await c.evaluate(el=>el.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext())
    await ui.waitFor({state:'detached'})
    await p.getByText(/Đã mất WebGL/).waitFor()
    await p.locator('[data-act=walk]').click()
    await c.waitFor()
    const reduced=await p.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches)
    assert.equal(reduced,phone)
    results[phone?'offlineTouch':'webMouse']={reduced,png:[png.width,png.height],contextRecovery:true,timingMs:timing}
    console.log(results)
    await p.close()
  }
  const page=await open(760,480)
  let blocked=0
  await page.route('**/viewer-*.js',route=>{blocked++;return route.abort()})
  await page.goto(url)
  await page.locator('[data-view="face"]:enabled').waitFor()
  await page.locator('#open-walk').evaluate(b=>b.click())
  await page.getByText(/Không mở được 3D/).waitFor()
  assert.ok(blocked)
  await page.locator('[data-act="tab:3"]').click()
  const resume=performance.now()
  await page.keyboard.press('Escape')
  await page.waitForFunction(()=>!document.querySelector('dialog').open&&document.activeElement.id==='open-walk')
  assert.deepEqual(errors,[])
  results.returnMs=Math.round(performance.now()-resume)
  results.moduleFallback=true
  await writeFile(folder+'release.json',JSON.stringify(results,null,2)+'\n')
  console.log(results)
}finally{await browser.close();await server.close()}
