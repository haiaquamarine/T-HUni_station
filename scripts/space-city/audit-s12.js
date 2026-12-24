import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {locations} from '../../src/interior/layout.js'
import {route} from '../../src/interior/network.js'
import {structure} from './structure.js'
import {districts,ids,scenarios,demand,inventory,shared,time,shops} from '../../src/city/plan.js'
import {population,census,reserve,attendance} from '../../src/city/people.js'
import {distribution,transact,batch,flow} from '../../src/city/supply.js'
import {coverage,itinerary,position,board} from '../../src/city/travel.js'

const blocks=locations(readFileSync('docs/interior/LOCATIONS.csv','utf8'))
const runs=scenarios.map(n=>{
  const residents=population(n)
  const day=[]
  for(let h=0;h<24;h++){
    const {counts,positions}=census(residents,h*60)
    const family=['0374','0375','0376','0010'].map(index=>positions.get('H3P-'+index))
    day.push({hour:h,family,total:Object.values(counts).reduce((a,b)=>a+b),travelling:counts.travelling||0,
      unplaced:counts.unplaced||0,queue:counts.queue||0})
  }
  return {demand:demand(n),day,closedAt7:census(residents,420,{closed:'H3P'}).counts}
})
const seats=[]
const waiting=[]
for(let i=1;i<=125;i++){
  const r=reserve(seats,{d:'H3P',id:'stage',who:'G'+i,start:1080,event:'Đêm sao'})
  if(r!=='Đã nhận')waiting.push(i)
}
seats[0].end=1100
const hall=[1079,1080,1100,1170].map(t=>({hour:time(t),...attendance(seats,'H3P','stage',t)}))
const lot=batch()
let t=540
for(let i=0;i<flow.length;i++){
  t=Math.max(t,lot.due)
  const worker=population(12000).filter(p=>p.d==='H3P')
  const {positions}=census(worker,t)
  const staff=worker.find(p=>positions.get(p.id)==='work-depot')
  assert.ok(staff)
  assert.equal(transact(blocks,lot,{key:'tx'+i,t,worker:staff.id}),flow[i][3])
}
const travel=board(itinerary(blocks,'H3P','H4M',420),15)
const trip=travel.segments.map(s=>{
  const at=position(travel,s.start)
  return {...s,onBoard:at.onBoard}
})
const result={
  version:1,seed:42,structure:structure(blocks),districts,
  districtExample:inventory('H3P'),shared,
  doors:shops.map(p=>({id:p.id,x:p.side*9,z:p.z,staffOnly:['kitchen','depot'].includes(p.id)})),
  schools:ids.map(d=>({d,local:coverage(blocks,d,d,420),
    relocated:coverage(blocks,d,d.slice(0,2)+(d.endsWith('P')?'M':'P'),420)})),
  interDistrict:ids.map(d=>[d,...['H70','H71','H73'].map(to=>itinerary(blocks,d,to,420).seconds)]),
  runs,hall,waiting,aid:route(blocks,'H4M','H70','aid'),
  interruption:route(blocks,'H4M','H70','aid',{closed:'K05'}),
  sample:{trip,queue:travel.queue,arrival:position(travel,travel.depart+travel.seconds)},
  local:itinerary(blocks,'H3P','H3P',420),lot,
  day:distribution(12000),event:distribution(12000,true)
}
const output=JSON.stringify(result,(k,x)=>typeof x==='number'?Number(x.toPrecision(11)):x,2)+'\n'
if(process.argv.includes('--check')){
  assert.equal(output,readFileSync('docs/space-city/evidence/s12.json','utf8'))
  console.log('S1–S12 · số đo trùng hồ sơ')
}else process.stdout.write(output)
