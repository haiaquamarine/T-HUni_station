// Sample existing Mk.II section curves in 2D. No scene or mesh is built.
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {hullPoint,dockFrame} from '../src/hull.js'
import {sockets} from '../src/engineering/layout.js'
import {zones,centerMetres,mass} from '../src/engineering/budget.js'
import {locations,plan,levels,doorPath} from '../src/interior/layout.js'

import {route} from '../src/interior/network.js'
import {budget,demonstrate,incidents,traffic,initial,advance} from '../src/interior/world.js'

const index=locations(readFileSync('docs/interior/LOCATIONS.csv','utf8'))
const blocks=[...index.values()]
const margin={armor:60,support:80,mounts:100}
const reserve=Object.values(margin).reduce((x,y)=>x+y)
const conflicts=[], checks=[], ids=new Set(), doors=new Set()
let floors=0, beds=0, count=0
const round=x=>Math.round(x*100)/100
const samples=1440
const curve=x=>Array.from({length:samples},(_,i)=>{
  const p=hullPoint(x/1000,2*Math.PI*i/samples)
  return [p.z*1000,p.y*1000]
})
function clearance(poly,z,y) {
  let inside=false, best=Infinity
  for(let i=0;i<poly.length;i++){
    const [x1,y1]=poly[i], [x2,y2]=poly[(i+1)%poly.length]
    const dx=x2-x1,dy=y2-y1
    if((y1>y)!==(y2>y)&&z<x1+(y-y1)*dx/dy)inside=!inside
    const t=Math.max(0,Math.min(1,((z-x1)*dx+(y-y1)*dy)/(dx*dx+dy*dy)))
    best=Math.min(best,(z-x1-t*dx)**2+(y-y1-t*dy)**2)
  }
  return (inside?1:-1)*Math.sqrt(best)
}
const breaks=[-12490,-12420,-12150,-11400,-9500,-7000,-4500,-1000,2750,4700,5950,7620,7700,9450,11180,12100,12440,12490]
const cuts=new Set([...breaks,...sockets.flatMap(([x,,s])=>[x,x+.32,x+.32-1.45*s,x+.32+1.45*s].map(v=>Math.round(v*1000)))])
for(const b of blocks) {
  for(const a of blocks)if(a.id<b.id){
    const gaps=['x','y','z'].map(k=>Math.abs(a[k]-b[k])-(a['d'+k]+b['d'+k])/2)
    if(gaps.every(g=>g<0))conflicts.push({a:a.id,b:b.id,gaps})
  }
  const n=Math.max(2,Math.ceil(b.dx/50))
  for(let i=0;i<=n;i++) cuts.add(b.x-b.dx/2+b.dx*i/n)
  cuts.add(b.x)
  for(const l of levels(b)){
    const p=plan(b,l.n)
    floors++
    for(const [i,r] of p.rooms.entries()){
      assert(!ids.has(r.id));ids.add(r.id)
      if(r.code.startsWith('G'))beds++
      assert(r.u>=0 && r.v>=0 && r.u+r.w<=p.width+.001 && r.v+r.h<=p.height+.001,r.id)
      for(const t of p.rooms.slice(i+1))
        assert(r.u+r.w<=t.u+.001 || t.u+t.w<=r.u+.001 || r.v+r.h<=t.v+.001 || t.v+t.h<=r.v+.001,r.id)
      assert(doorPath(p,r.id,p.coreA)||doorPath(p,r.id,p.coreB),r.id)
    }
    for(const d of p.doors){assert(!doors.has(d.id));doors.add(d.id)}
  }
}
const nearest=new Map()
const views=[]
for(const x of [...cuts].sort((a,b)=>a-b)){
  const poly=curve(x)
  if([-6150,-3500,-1500,3500,10100].includes(x))
    views.push({x,outline:poly.filter((_,i)=>i%10===0).map(pt=>pt.map(Math.round))})
  for(const b of blocks.filter(b=>Math.abs(x-b.x)<=b.dx/2+.001)){
    for(let j=-3;j<=3;j++)for(let k=-3;k<=3;k++){
      if(Math.abs(j)<3&&Math.abs(k)<3&&j*k!==0)continue
      const y=b.y+j*b.dy/6,z=b.z+k*b.dz/6
      const d=clearance(poly,z,y)
      count++
      if(!nearest.has(b.id)||nearest.get(b.id).raw>d)nearest.set(b.id,{raw:d,x,y,z})
    }
  }
}
for(const {id,x,y,z} of blocks){
  const c=nearest.get(id)
  const row={id,before:[x,y,z],after:[x,y,z],nearest:[c.x,c.y,c.z].map(round),clearance:round(c.raw),remaining:round(c.raw-reserve)}
  checks.push(row)
  if(c.raw<reserve)conflicts.push(row)
}
const shore=dockFrame().position.multiplyScalar(1000).toArray()
const summary={margin,reserve,samples,cuts:cuts.size,count,conflicts,minimum:checks.toSorted((a,b)=>a.remaining-b.remaining)[0],
  floors,rooms:ids.size,doors:doors.size,beds,
  sourceMassKg:mass,sourceCenterM:centerMetres.toArray(),roomMassKg:null,
  zones:zones.map(z=>({id:z.id,kg:z.kg})),shore:shore.map(round)}
const profile=Array.from({length:129},(_,i)=>{
  const x=Math.round(-12490+24980*i/128)
  const slice=curve(x)
  return [x,Math.round(Math.max(...slice.map(v=>v[0])))]
})
const journeys=[
  ['F01-L02-R03','H3P-L03-G13-R04','resident'],
  ['H3P-L03-G13-R04','H3P-L06-R01','resident'],
  ['H3P-L06-R01','H3P-L03-G13-R04','resident',{power:'A'}],
  ['F01','F03','cargo'],['H4M-L08-R09','H70-L01-R01','aid'],['C04','N01','robot'],
  ['K10','K04','resident'],['H3P','K03','resident',{closed:'K04'}],
  ['K10','K04','resident',{closed:'K10'}],['F01-L02-R01','K10','resident']
].map(args=>({args,result:route(index,...args)}))
const rush=[{},{power:'A'},{closed:'K04'}].map(fault=>{
  const s=initial()
  s.fault=fault
  const series=[]
  for(let i=0;i<16;i++){
    advance(s,60)
    const t=traffic(s,index)
    series.push([s.seconds,t.queue,t.boarded])
  }
  return {fault,columns:['seconds','queue','boarded'],series}
})
const evidence={
  populations:[9600,12000,15000].map(n=>budget(n)),journeys,rush,
  scenarios:Object.entries(incidents).map(([code,input])=>({input,...demonstrate(index,code)}))
}
const outputs={
  'docs/interior/evidence/scenarios.json':JSON.stringify(evidence,null,2),
  'docs/interior/evidence/audit.json':JSON.stringify({summary,checks},null,2),
  'src/interior/sections.json':JSON.stringify({views,profile})
}
for(const [name,body] of Object.entries(outputs)){
  if(process.argv.includes('--check'))assert.equal(readFileSync(name,'utf8'),body+'\n',name)
  else writeFileSync(name,body+'\n')
}
console.log(summary)
assert.equal(beds,12000)
assert.equal(conflicts.length,0)
