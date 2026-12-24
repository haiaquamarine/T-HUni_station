import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {mkdir,writeFile,stat} from 'node:fs/promises'
import assert from 'node:assert/strict'

const dir='artifacts/interior/walk/'
await mkdir(dir,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,
  args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage','--enable-precise-memory-info']})
const failures=[]
const file='artifacts/interior/THUni-Interior-3D.html'
const report={browser:browser.version(),bytes:(await stat(file)).size,scenes:{},loads:[],cycle:[]}
async function open(file,width,height,touch=false){
  const page=await browser.newPage({viewport:{width,height},offline:true,hasTouch:touch,reducedMotion:'reduce'})
  page.setDefaultTimeout(120000)
  page.on('pageerror',e=>{failures.push(e.message);console.error(e.message)})
  page.on('console',m=>{if(m.type()==='error'){failures.push(m.text());console.error(m.text())}})
  page.on('request',r=>{if(r.url().startsWith('http'))failures.push(r.url())})
  await page.goto(pathToFileURL(file).href)
  return page
}

try{
  const p=await open(file,1216,768)
  const ui=p.locator('#walk-host')
  const canvas=ui.locator('canvas')
  const click=id=>ui.locator('#'+id).click()
  const read=id=>ui.locator('#'+id).innerText()
  const select=(id,value)=>ui.locator('#'+id).selectOption(value)
  const choose=v=>select('place',v)
  const name=()=>canvas.getAttribute('data-sector')
  const position=async()=> (await canvas.getAttribute('data-position')).split(',').map(Number)
  const enter=async(id,v)=>{
    const box=ui.locator('#'+id)
    await box.fill(v)
    await box.press('Enter')
  }
  const frame=()=>canvas.evaluate(c=>new Promise(resolve=>requestAnimationFrame(()=>{
    const [calls,triangles,textures,geometries]=c.dataset.frame.split(',').map(Number)
    resolve({calls,triangles,textures,geometries,heap:performance.memory?.usedJSHeapSize??null})
  })))
  async function capture(tag){
    report.scenes[tag]={id:await name(),eye:await position(),...await frame()}
    await canvas.screenshot({path:dir+tag+'.jpg',type:'jpeg',quality:88})
    console.log('Captured',tag)
  }
  await canvas.waitFor()
  report.startMs=await p.evaluate(()=>performance.now())
  assert.equal(await name(),'F01-L02-R01')
  await capture('F01')
  await click('cut')
  await click('step')
  assert.match(await read('message'),/Tạm ngưng/)
  await click('cut')
  await click('step');await click('step')
  await click('cross')
  assert.ok(Math.abs((await position())[2]+4)<.01)
  await click('step')
  assert.equal(await name(),'F01-L02-R02')
  await capture('lock')
  await click('step');await click('cross');await click('step')
  assert.equal(await name(),'F01-L02-R03')
  await capture('lobby')
  await click('transfer')
  assert.match(await name(),/^K10-L02/)
  await capture('K10')
  await click('prev')
  assert.equal(await name(),'F01-L02-R03')
  await choose('K10-L02')
  await click('line')
  assert.equal(await name(),'K10-L02-R01')
  await click('arrival')
  assert.match(await read('clock'),/5 s/)
  await enter('destination','K04-L02')
  for(let i=9;i>=4;i--){
    await click('next')
    assert.ok((await name()).startsWith('K0'+i+'-L02'))
  }
  await choose('H3P-L03-G13-R04')
  await capture('R04')
  await click('common')
  await capture('G13')
  await enter('destination','H3P-L06-R01')
  await click('next')
  assert.equal(await name(),'H3P-L06-R01')
  await click('prev')
  assert.equal(await name(),'H3P-L03-G13-R04')
  await select('access','guest')
  for(const addr of ['D1P-S00','C01-L05-R01']){
    await choose(addr)
    assert.match(await read('message'),/Không có quyền/)
    assert.match(await name(),/^K10/)
  }
  await select('access','crew')
  await choose('C01-L05-R01')
  await capture('C01')
  await choose('H70-L01')
  await capture('H70')
  await choose('A2M-L01')
  await capture('A2M')
  await select('access','robot')
  await enter('destination','N01-S00')
  await click('next');await click('next')
  assert.equal(await name(),'N01-S00-R01')
  await choose('D1P-S00')
  await capture('D1P')
  assert.match(await read('readout'),/D4 ×3/)
  await choose('D1M-S00')
  assert.match(await read('readout'),/D8 ×3/)
  await select('access','cargo')
  await click('lot')
  assert.match(await read('readout'),/A51/)
  await select('access','resident')
  for(let i=0;i<10;i++){
    const start=performance.now()
    await choose(i%2?'H3P-L03-G13-R04':'K10-L02')
    const current=await frame()
    report.loads.push(Math.round(performance.now()-start))
    report.cycle.push(current)
    if(i>1){
      assert.equal(current.textures,report.cycle[i-2].textures)
      assert.equal(current.geometries,report.cycle[i-2].geometries)
    }
  }
  report.motionMs=await canvas.evaluate(async c=>{
    const samples=[]
    c.focus()
    let t=performance.now()
    for(let i=0;i<20;i++){
      c.dispatchEvent(new KeyboardEvent('keydown',{code:'ArrowLeft'}))
      await new Promise(requestAnimationFrame)
      c.dispatchEvent(new KeyboardEvent('keyup',{code:'ArrowLeft'}))
      await new Promise(requestAnimationFrame)
      const now=performance.now()
      samples.push(Math.round(now-t))
      t=now
    }
    return samples
  })
  assert.equal(failures.length,0)
  await click('atlas')
  assert.equal(await p.locator('#room').inputValue(),'H3P-L03-G13-R04')
  await p.locator('[data-act="tab:4"]').click()
  await p.locator('[data-act="case:S08"]').click()
  await p.locator('[name=address]').fill('F01-L02-R01')
  await p.locator('[name=address]').press('Enter')
  await p.locator('[data-act=walk]').click()
  assert.match(await read('operations'),/Chưa rõ/)
  await click('step')
  assert.match(await read('message'),/Giữ khóa/)
  await click('atlas')
  await p.locator('[data-act="tab:3"]').click()
  assert.match(await p.locator('article').first().innerText(),/Trong khóa · 1/)
  await p.close()
  console.log('Lock, return, six rail segments, school, permissions, telemetry, 10 loads, S08 OK')

  const phone=await open(file,390,844,true)
  assert.ok(await phone.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  const touch=phone.locator('#walk-host canvas')
  await touch.tap()
  await phone.locator('#walk-host #cut').tap()
  assert.match(await phone.locator('#walk-host #tag').innerText(),/MẶT CẮT/)
  await phone.locator('#walk-host #atlas').tap()
  assert.equal(await phone.locator('#room').inputValue(),'F01-L02-R01')
  await phone.close()
  console.log('Touch, cutaway and return OK')
  await writeFile(dir+'metrics.json',JSON.stringify(report,null,2)+'\n')

  const viewer=await open('artifacts/c12/THUni-Offline.html',640,460)
  await viewer.waitForSelector('[data-view="face"]:enabled')
  await viewer.locator('#failure').evaluate(el=>{el.value=4;el.dispatchEvent(new Event('change'))})
  const values=()=>viewer.evaluate(()=>['clock','power','failure','timeline','camera-distance','active-view','plant']
    .map(key=>{const el=document.getElementById(key);return el.value??el.textContent}))
  const before=await values()
  for(let i=0;i<2;i++){
    await viewer.locator('#open-walk').evaluate(el=>el.click())
    await viewer.locator('#walk-host canvas').waitFor()
    if(!i){
      await viewer.locator('#walk-host #access').selectOption('robot')
      await viewer.locator('#walk-host #place').selectOption('D1M-S00')
      assert.match(await viewer.locator('#walk-host #readout').innerText(),/D5 ×3 · Cô lập/)
    }
    await viewer.keyboard.press('Escape')
    await viewer.waitForFunction(()=>!document.querySelector('dialog').open&&document.activeElement.id==='open-walk')
    assert.deepEqual(await values(),before)
  }
  await viewer.close()
  assert.deepEqual(failures,[])
  console.log('Mk.II offline, read-only telemetry, re-entry and Escape OK')
}finally{
  await browser.close()
}
