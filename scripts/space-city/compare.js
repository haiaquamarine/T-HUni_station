import {readFileSync,mkdirSync,writeFileSync} from 'node:fs'
import {PNG} from 'pngjs'
import {shops} from '../../src/city/plan.js'

const folder='artifacts/space-city/s16'
const baseline=process.argv[2]||'artifacts/space-city/s12'
const current=process.argv[3]||folder+'/city'
const read=(d,id)=>PNG.sync.read(readFileSync(d+'/'+id+'.png'))
const views=['day','noon','backup','gray','dawn','night','sunset',...shops.map(s=>s.id)]
const crop={x:0,y:135,w:1100,h:390}
function compare(a,b){
  for(const img of [a,b])if(img.width!==1100||img.height!==650)throw Error('Khác kích thước')
  let sum=0,changed=0
  for(let y=crop.y;y<crop.y+crop.h;y++)for(let x=0;x<crop.w;x++){
    const i=4*(1100*y+x)
    const d=[0,1,2].reduce((total,j)=>total+Math.abs(a.data[i+j]-b.data[i+j]),0)
    sum+=d;if(d)changed++
  }
  return {changed,mae:sum/(3*crop.w*crop.h)}
}
const report={crop,between:{},maskedPairs:{}}
for(const v of views)report.between[v]=compare(read(baseline,v),read(current,v))
for(const [a,b] of [['market','admin'],['school','library'],['kitchen','gym'],['clinic','counsel'],['single','family']]){
  report.maskedPairs[a+'-'+b]=compare(read(current,a),read(current,b))
}
mkdirSync(folder,{recursive:true})
writeFileSync(folder+'/compare.json',JSON.stringify(report,null,2)+'\n')
console.log('23 views, changes',Object.values(report.between).filter(x=>x.changed).length,report.maskedPairs)
