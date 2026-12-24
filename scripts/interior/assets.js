import {writeFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {dir,studio} from './studio.js'
import {sample} from '../../src/interior/film/track.js'

const dest=dir+'/assets'
await mkdir(dest,{recursive:true})
const report=[]
await studio(async p=>{
  for(const [name,index] of Object.entries({F01:324,K10:710,K04:900,R04:1103,A1P:1476,C01:1716})){
    const {cut,eye,aim}=sample(index)
    const item={name,index,address:cut.id,eye,aim,fov:cut.fov,seconds:cut.seconds,looks:[]}
    const capture=(look='cinema',gray=false)=>p.evaluate(
      args=>window.studio.frame(...args),[index,look,gray,true])
    for(const look of ['service','cinema','night','gray']){
      const data=await capture(look==='gray'?'cinema':look,look==='gray')
      const file=name+'-'+look+'.jpg'
      await writeFile(dest+'/'+file,Buffer.from(data,'base64'))
      item.looks.push(file)
      if(look==='cinema')assert.equal(await capture(),data,'Unstable static frame')
    }
    const {data,...counts}=await p.evaluate(async()=>{
      const {exportSector}=await import('/src/interior/film/assets.js')
      return exportSector(window.studio.view.scene)
    })
    const bytes=Buffer.from(data,'base64')
    assert.equal(bytes.toString('ascii',0,4),'glTF')
    assert.equal(bytes.readUInt32LE(8),bytes.length)
    await writeFile(dest+'/'+name+'.glb',bytes)
    report.push({...item,...counts,bytes:bytes.length})
    console.log(name,counts,bytes.length)
  }
})
await writeFile(dest+'/manifest.json',JSON.stringify(report,null,2)+'\n')
