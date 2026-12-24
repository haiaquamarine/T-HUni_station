import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {readFile, mkdir} from 'node:fs/promises'

const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,
  args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
const failures=[]
async function open(file,width,height){
  const p=await browser.newPage({viewport:{width,height},offline:true,reducedMotion:'reduce'})
  p.setDefaultTimeout(45000)
  p.on('pageerror',e=>{failures.push(e.message);console.error(e.message)})
  p.on('console',m=>{if(m.type()==='error'){failures.push(m.text());console.error(m.text())}})
  p.on('request',r=>{if(r.url().startsWith('http'))failures.push(r.url())})
  await p.goto(pathToFileURL(file).href)
  return p
}
const click=(p,id)=>p.locator('[data-act="'+id+'"]').click()
try {
  console.log(browser.version())
  const dir='artifacts/interior/'
  await mkdir(dir,{recursive:true})
  for(const width of [1366,390]){
    const p=await open(dir+'THUni-Interior-2D.html',width,900)
    assert.equal(await p.locator('#block option').count(),66)
    for(let i=0;i<5;i++)await p.locator('#cut').selectOption(''+i)
    const input=p.locator('[name=address]')
    await input.fill('XXX')
    await input.press('Enter')
    assert.match(await p.locator('[role=status]').innerText(),/Không tìm/)
    await input.fill('H3P-L03-G13-R04')
    await input.press('Enter')
    assert.equal(await p.locator('[data-room]').count(),10)
    assert.equal(await p.locator('#room').inputValue(),'H3P-L03-G13-R04')
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    await p.screenshot({path:dir+'R04-'+width+'.png',fullPage:true})
    const received=p.waitForEvent('download')
    await click(p,'export')
    const data=JSON.parse(await readFile(await (await received).path(),'utf8'))
    assert.equal(data.rooms.length,250)
    assert.equal(data.doors.length,300)
    await click(p,'tab:2')
    await click(p,'ex:1')
    assert.match(await p.locator('article').first().innerText(),/450 s/)
    await p.locator('#edge').check()
    assert.match(await p.locator('ol').innerText(),/K05 → K04 · Đường tàu B/)
    await click(p,'tab:4')
    for(let i=1;i<=10;i++){
      const k='S'+String(i).padStart(2,'0')
      await click(p,'case:'+k)
      assert.ok((await p.locator('[role=status]').innerText()).startsWith(k))
    }
    await click(p,'case:S08')
    await click(p,'tab:0')
    await p.locator('#cut').selectOption('2')
    await click(p,'tab:3')
    assert.match(await p.locator('article').first().innerText(),/Trong khóa · 1/)
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    console.log(width,'offline atlas, cuts, search, export, detour and incidents OK')
    await p.close()
  }
  const p=await open('artifacts/c12/THUni-Offline.html',640,360)
  p.setDefaultTimeout(180000)
  await p.waitForSelector('[data-view="face"]:enabled')
  await p.locator('.drive .console summary').click()
  await p.locator('#failure').selectOption('3')
  console.log('Loaded viewer and disabled bank 4')
  const snapshot=()=>p.evaluate(()=>['power','clock','failure','timeline','active-view','camera-distance','delta','plant','play','timecode']
    .map(id=>{const el=document.getElementById(id);return el.value??el.textContent}))
  const show=async()=>{
    await p.locator('#open-interior').evaluate(el=>el.click())
    await p.waitForSelector('#interior-map[open]')
    await p.locator('#role').waitFor()
  }
  for(let i=0;i<10;i++){
    const before=await snapshot()
    await show()
    if(i===0){
      await click(p,'tab:3')
      assert.match(await p.locator('.bank').nth(3).innerText(),/Cô lập/)
      await click(p,'step')
    }
    assert.match(await p.locator('#interior-map article').first().innerText(),/Chờ nguồn/)
    if(i%2)await click(p,'back')
    else await p.keyboard.press('Escape')
    await p.waitForFunction(()=>!document.querySelector('dialog').open&&document.activeElement.id==='open-interior')
    assert.deepEqual(await snapshot(),before)
    console.log('Restored viewer',i+1)
  }
  // Re-open within the same task, before the previous close event is delivered.
  await show()
  assert.equal(await p.evaluate(()=>{
    const panel=document.getElementById('interior-map')
    panel.close()
    document.getElementById('open-interior').click()
    return panel.open
  }),true)
  await click(p,'back')
  await p.locator('#timeline').evaluate(el=>{el.value=120;el.dispatchEvent(new Event('input'))})
  await show()
  await click(p,'step')
  assert.match(await p.locator('#interior-map article').first().innerText(),/Chờ nguồn/)
  await click(p,'back')
  assert.equal(await p.locator('#timeline').inputValue(),'120')
  assert.deepEqual(failures,[])
  console.log('Mk.II offline · 10 cycles, focus, controls, lock, drive and film OK')
} finally {
  await browser.close()
}
