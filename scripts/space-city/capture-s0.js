// Exercise the original viewer, including its PNG download, without a network.
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright-core'
import {PNG} from 'pngjs'
import {locations,resolveAddress} from '../../src/interior/layout.js'

const blocks=locations(await readFile('docs/interior/LOCATIONS.csv','utf8'))
const dir='artifacts/space-city/s0'
const pairs=[
  ['L01-R06','L01-R03'], ['L06-R01','L06-R07'],
  ['L07-R01','L07-R03'], ['L08-R01','L08-R08']
]
await mkdir(dir,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,
  args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
try{
  const page=await browser.newPage({viewport:{width:1100,height:650},deviceScaleFactor:1,
    reducedMotion:'reduce',offline:true})
  const errors=[],frames=[]
  page.setDefaultTimeout(120000)
  page.on('pageerror',e=>errors.push(e.message))
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
  await page.goto(pathToFileURL('artifacts/interior/THUni-Interior-3D.html').href)
  const ui=page.locator('#walk-host')
  const target=ui.locator('#target')
  for(const part of pairs.flat()){
    const id='H3P-'+part
    await target.fill(id)
    await target.press('Enter')
    const canvas=ui.locator('canvas')
    assert.equal(await canvas.getAttribute('data-sector'),id)
    assert.equal(await canvas.getAttribute('data-light'),'service')
    const [png]=await Promise.all([page.waitForEvent('download'),ui.locator('#photo').click()])
    assert.equal(png.suggestedFilename(),'THUni-III-'+id+'-service.png')
    await png.saveAs(dir+'/'+id+'.png')
    const data=await readFile(dir+'/'+id+'.png','base64')
    frames.push({id,label:resolveAddress(blocks,id).room.label,data})
    console.log(id,await canvas.getAttribute('data-position'))
  }
  assert.deepEqual(errors,[])
  // Exact RGBA matches on the source PNGs, before adding titles or resizing.
  // Diagnostic only. The existing C10 comparator and tolerances stay separate.
  const comparisons=[]
  for(let i=0;i<frames.length;i+=2){
    const pair=frames.slice(i,i+2)
    const [a,b]=pair.map(f=>PNG.sync.read(Buffer.from(f.data,'base64')))
    assert.equal(a.width,b.width)
    assert.equal(a.height,b.height)
    let changed=0
    for(let k=0;k<a.data.length;k+=4)
      if(a.data.readUInt32LE(k)!==b.data.readUInt32LE(k))changed++
    comparisons.push({rooms:pair.map(f=>f.id),width:a.width,height:a.height,changed})
  }
  const report={browser:browser.version(),light:'service',comparisons}
  await writeFile(dir+'/pairs.json',JSON.stringify(report,null,2)+'\n')
  const sheet=await page.evaluate(async frames=>{
    const out=document.createElement('canvas')
    out.width=1000
    out.height=4*368+10
    const ctx=out.getContext('2d')
    ctx.fillStyle='#09151f'
    ctx.fillRect(0,0,out.width,out.height)
    ctx.imageSmoothingQuality='high'
    for(const [i,{id,label,data}] of frames.entries()){
      const img=new Image()
      img.src='data:image/png;base64,'+data
      await img.decode()
      const x=14+496*(i%2),y=368*Math.floor(i/2)
      ctx.fillStyle='#9be4d1'
      ctx.font='bold 16px monospace'
      ctx.fillText(id,x+2,y+32)
      ctx.fillStyle='#edf3f7'
      ctx.font='bold 18px sans-serif'
      ctx.fillText(label,x+152,y+32)
      ctx.drawImage(img,x,y+46,476,Math.round(476*img.height/img.width))
    }
    return out.toDataURL('image/webp',.83).split(',')[1]
  },frames)
  await writeFile(dir+'/h3p.webp',Buffer.from(sheet,'base64'))
}finally{await browser.close()}
