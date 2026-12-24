import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright-core'
import {shops,ids} from '../../src/city/plan.js'

const release=process.argv.includes('--s16')
const dir='artifacts/space-city/'+(release?'s16/city':'s12')
await mkdir(dir,{recursive:true})
const url=pathToFileURL('artifacts/space-city/THUni-MkIV-'+(release?'S16':'S12')+'.html').href+'#inspect'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,
  args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage','--enable-precise-memory-info']})
const failures=[]
try{
  const page=await browser.newPage({viewport:{width:1100,height:650},reducedMotion:'reduce',offline:true})
  page.setDefaultTimeout(20000)
  page.on('pageerror',e=>failures.push(e.message))
  const click=id=>page.locator('[data-do="'+id+'"]').click()
  const shot=async name=>{
    await page.screenshot({path:dir+'/'+name+'.png'})
    console.log(name)
  }
  const measure=()=>page.evaluate(()=>({...cityInspect.view.stats(),heap:performance.memory?.usedJSHeapSize,
    geometries:cityInspect.view.stats().geometries}))
  await page.goto(url)
  const result={browser:browser.version(),initial:await measure(),loadMs:Math.round(await page.evaluate(()=>performance.now())),loops:[]}
  await shot('day')
  await click('tab0')
  await shot('map')
  await click('visit-station')
  await shot('arrival')
  // Walk both directions with collision subdivision, rather than checking endpoints alone.
  const edges=await page.evaluate(shops=>{
    const v=cityInspect.view,edges=[]
    v.jump('station')
    const walk=(x,z)=>{
      v.step(x-v.pos.x,v.pos.z-z,0,0)
      if(Math.hypot(v.pos.x-x,v.pos.z-z)>.001)throw Error('Blocked '+x+' '+z+' at '+JSON.stringify(v.pos))
    }
    walk(3.56,51);walk(3.56,-20);walk(0,-20);walk(0,-41)
    walk(0,-20);walk(3.56,-20);walk(3.56,51);walk(0,51)
    for(const p of shops){
      v.jump(p.id)
      const locked=['depot','kitchen'].includes(p.id)
      const pass=v.free(p.side*9,p.z,.48)
      const x=v.pos.x
      v.step(0,4,0,0)
      if(locked===pass||locked!==(Math.abs(v.pos.x)<9))throw Error('Wrong threshold '+p.id)
      if(!locked){
        v.step(0,-4,0,0)
        if(Math.abs(v.pos.x-x)>.001)throw Error('Return '+p.id)
      }
      edges.push([p.id,pass])
    }
    return edges
  },shops)
  result.edges=edges
  await page.evaluate(()=>{cityInspect.focus('station');cityInspect.view.step(0,0,Math.PI,0)})
  await shot('return')
  await page.evaluate(()=>{cityInspect.focus('plaza');cityInspect.act('block')})
  assert.deepEqual(await page.evaluate(()=>[-3.56,3.56].map(x=>cityInspect.view.free(x,8))),[false,true])
  await shot('barrier')
  await page.evaluate(()=>cityInspect.act('block'))
  await page.keyboard.down('w');await page.waitForTimeout(380);await page.keyboard.up('w')
  assert.ok(await page.evaluate(()=>cityInspect.view.pos.z<21))
  for(const [h,name] of [[6,'dawn'],[18,'sunset'],[22,'night'],[12,'noon']]){
    await page.evaluate(h=>{cityInspect.focus('plaza');cityInspect.act('time-'+h)},h)
    await shot(name)
  }
  await page.evaluate(()=>cityInspect.act('outage'));await shot('backup')
  await page.evaluate(()=>{cityInspect.act('outage');cityInspect.act('gray');cityInspect.act('blind')})
  await shot('gray')
  for(const {id} of shops){
    await page.evaluate(id=>cityInspect.focus(id),id)
    await shot(id)
  }
  await page.evaluate(()=>{cityInspect.act('gray');cityInspect.act('blind')})
  await click('tab2');await page.selectOption('#service','clinic')
  await click('k05');assert.match(await page.innerText('#drawer'),/Không có tuyến/)
  await click('k05')
  await click('tab5');await click('resetFault')
  await click('tab2');await click('book')
  assert.match(await page.innerText('#notice'),/Đã nhận/)
  await click('book');assert.match(await page.innerText('#notice'),/Trùng/)
  await click('leave')
  await click('tab4')
  for(let i=0;i<16;i++){
    if(!await page.locator('[data-do="send"]').count())break
    await click('send')
  }
  assert.equal(await page.evaluate(()=>cityInspect.state.lot.stock.thu),12)
  await click('tab2');await page.selectOption('#service','dining');await click('collect')
  assert.equal(await page.evaluate(()=>cityInspect.state.lot.stock.cấp),1)
  await click('tab5');await click('save')
  const saved=await page.evaluate(()=>JSON.stringify(cityInspect.state))
  await click('hour');await click('load')
  assert.equal(await page.evaluate(()=>JSON.stringify(cityInspect.state)),saved)
  await click('tab3');await click('board');await click('tick')
  await shot('rail');await click('leg');await click('cancel')
  assert.equal(await page.evaluate(()=>cityInspect.state.d),'H3P')
  await click('fault-A');await click('board');await click('end')
  assert.equal(await page.evaluate(()=>cityInspect.state.d),'H4M')
  const t=await page.evaluate(()=>cityInspect.state.t)
  for(let i=0;i<10;i++){
    await page.selectOption('#district',ids[i])
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>resolve())))
    result.loops.push(await measure())
  }
  assert.equal(await page.evaluate(()=>cityInspect.state.t),t)
  console.log('memory',result.initial,result.loops.map(m=>[m.geometries,m.textures]))
  assert.ok(result.loops.every(m=>m.textures<=result.initial.textures+2&&m.geometries<=result.initial.geometries+2))
  await page.setViewportSize({width:390,height:844})
  await shot('phone');await click('tab1');await page.selectOption('#scale','15000')
  assert.match(await page.innerText('#drawer'),/3000/)
  assert.ok(await page.evaluate(()=>document.body.scrollWidth<=innerWidth))
  await shot('phonePanel')
  await page.evaluate(()=>document.querySelector('canvas').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext())
  await page.waitForSelector('.map')
  await click('visit-park')
  assert.equal(await page.evaluate(()=>cityInspect.state.focus),'park')
  assert.deepEqual(failures,[])
  result.maxSampledHeap=Math.max(result.initial.heap,...result.loops.map(m=>m.heap))
  console.log(result)
  await writeFile(dir+'/browser.json',JSON.stringify(result,null,2)+'\n')
}finally{await browser.close()}
