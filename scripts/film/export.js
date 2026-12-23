import { exactMetres } from './bounds.js'
import { createServer } from 'vite'
import { chromium } from 'playwright-core'
import { mkdir, writeFile, readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'

const out=resolve('artifacts/c12')
await mkdir(out,{recursive:true})
await writeFile(resolve(out,'bounds.json'),JSON.stringify(exactMetres())+'\n')
const server=await createServer({server:{host:'127.0.0.1',open:false}})
await server.listen()
let browser
try {
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--disable-dev-shm-usage']})
  const page=await browser.newPage({acceptDownloads:true})
  const base=server.resolvedUrls.local[0]
  await page.route(base+'bake.html',route=>route.fulfill({contentType:'text/html',body:'<!DOCTYPE html><title>T-HUni GLB</title>'}))
  await page.goto(base+'bake.html')
  for (const name of ['pilot','full']) {
    const [result,file]=await Promise.all([
      page.evaluate(async key=>(await import('/scripts/film/prepare.js'))[key](),name),
      page.waitForEvent('download',{timeout:180000}),
    ])
    const dest=resolve(out,name==='pilot'?'pilot.glb':'station.glb')
    await file.saveAs(dest)
    const data=await readFile(dest)
    assert.equal(data.toString('ascii',0,4),'glTF')
    assert.equal(data.readUInt32LE(8),data.length)
    const gltf=JSON.parse(data.toString('utf8',20,20+data.readUInt32LE(12)))
    assert.ok(gltf.images?.every(x=>x.bufferView!==undefined)??true)
    const {track,brush,report=result}=result
    console.log(name,report)
    await writeFile(resolve(out,name+'.json'),JSON.stringify({...report,images:gltf.images?.length||0},null,2)+'\n')
    if (name==='pilot') {
      execFileSync(process.env.BLENDER||'blender',['-b','--factory-startup','--python-exit-code','1',
        '-P','scripts/film/pilot.py','--',out],{stdio:'inherit'})
      if (process.argv.includes('--pilot')) break
    } else {
      await writeFile(resolve(out,'track.json'),JSON.stringify(track))
      await writeFile(resolve(out,'brush.png'),Buffer.from(brush,'base64'))
    }
  }
} finally {
  await browser?.close()
  await server.close()
}
