import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {locations,resolveAddress} from '../src/interior/layout.js'
import {route} from '../src/interior/network.js'
import {structure} from '../scripts/space-city/structure.js'
import {legacyHome,inventory,ids,scenarios,demand,venues} from '../src/city/plan.js'
import {coverage,itinerary,board,position} from '../src/city/travel.js'
import {population,census,exchange,attendance,reserve,serviceAllowed} from '../src/city/people.js'
import {distribution,transact,collect,flow,batch} from '../src/city/supply.js'
import {fresh,restore} from '../src/city/session.js'

const blocks=locations(readFileSync('docs/interior/LOCATIONS.csv','utf8'))
const sum=o=>Object.values(o).reduce((a,b)=>a+b,0)
test('S1 · hull margin, paired moments and interruption',()=>{
  const {zones,states:[nominal,ramp,failed,coast,stop]}=structure(blocks)
  assert.equal(zones.length,12)
  assert.ok(zones.every(z=>z.marginM>0&&!z.conflicts.length))
  assert.equal(nominal.pairAngularMomentum,0)
  assert.ok(failed.pairAngularMomentum>0&&ramp.torqueNmEach>0)
  assert.equal(coast.deckP,nominal.deckP)
  assert.equal(stop.pairJ,0)
})
test('S2 · infrastructure first, relocation and unmet demand',()=>{
  for(const d of ids){
    const inv=inventory(d)
    assert.ok(inv.remaining>0&&inv.reserved>inv.gross*.39)
    assert.equal(new Set(inv.pools.map(q=>q.address)).size,inv.pools.length)
    assert.ok(inv.pools.every(v=>resolveAddress(blocks,v.legacy)&&v.daily>=v.cap))
    const other=d.slice(0,2)+(d.endsWith('P')?'M':'P')
    assert.ok(coverage(blocks,d,other,420).seconds>coverage(blocks,d,d,420).seconds)
  }
  assert.equal(demand(15000).waiting,3000)
  assert.deepEqual(demand(15000).missingPerDistrict,{beds:250,school:31,nursery:6,lunch:250})
})
test('S5 · unique beds, exchange, shared core failure, stranded person',()=>{
  const p=population(12000)
  assert.ok(exchange(p,'H3P-0007','H3P-0008'))
  assert.equal(new Set(p.map(q=>q.bed)).size,12000)
  assert.equal(p.find(q=>q.id==='H3P-0374').bed,legacyHome('H3P'))
  const home=legacyHome('H3P'),door=resolveAddress(blocks,home).p.doors.find(d=>d.a===home)
  assert.match(itinerary(blocks,'H3P','H3P',420,{power:'A'}).segments[0].to,/-B$/)
  assert.ok(itinerary(blocks,'H3P','H3P',420,{doors:[door.id]}).error)
  assert.equal(census(p,420,{door:home}).positions.get('H3P-0374'),'trapped')
})
test('S7–8 · accept, reject, switch classes and transfer',()=>{
  const book=[]
  const take=(id,who,start=480,extra={})=>reserve(book,{id,who,d:'H4M',start,...extra})
  assert.equal(take('market','a',300),'Đóng cửa')
  assert.equal(take('market','a',480,{closed:true}),'Đóng cửa')
  assert.equal(take('nursery','a',420),'Đã nhận')
  assert.equal(take('school','a',420),'Trùng lịch')
  assert.equal(take('school','a',1860),'Đã nhận')
  for(let i=1;i<=4;i++)assert.equal(take('clinic','p'+i),'Đã nhận')
  assert.equal(take('clinic','p5'),'Chờ')
  assert.equal(take('clinic','p5',510),'Đã nhận')
  assert.equal(take('counsel','guest',540,{role:'guest'}),'Từ chối')
  assert.ok(serviceAllowed('depot','cargo')&&!serviceAllowed('kitchen','cargo')&&serviceAllowed('kitchen','crew'))
  assert.equal(route(blocks,'H4M','H70','aid').metres,3600)
  assert.ok(route(blocks,'H4M','H70','aid',{closed:'K05'}).error)
})
test('S9 · event changeover, reduced capacity, early departure',()=>{
  const b=[],add=(who,event='A',start=540)=>reserve(b,{id:'stage',d:'H3P',start,who,event,exit:true})
  assert.equal(add('x','A',480),'Đóng cửa')
  for(let i=1;i<=60;i++)assert.equal(add('p'+i),'Đã nhận')
  assert.equal(add('x'),'Chờ')
  assert.equal(add('x','B',630),'Trùng phòng')
  assert.equal(add('x','B',650),'Đã nhận')
  b[0].end=560
  assert.deepEqual(attendance(b,'H3P','stage',570),{in:60,out:1,inside:59})
  assert.equal(attendance(b,'H3P','stage',630).inside,0)
})
test('S10 · interrupted and rerouted trip, boarding, alighting, dwell',()=>{
  const go=(f={},role)=>itinerary(blocks,'H3P','H4M',420,f,role)
  const r=go()
  assert.ok(r.segments.some(l=>l.from==='K04'&&l.kind==='Tàu'))
  assert.ok(r.seconds===r.waiting+r.transfer+r.moving)
  assert.ok(go({power:'A'}).segments.every(l=>l.track==='B'))
  assert.ok(go({edge:'A-K04-K05'}).segments.some(l=>l.kind==='Tàu'&&l.track==='B'))
  assert.ok(go({closed:'H4M'}).error&&go({jam:true}).error&&go({},'cargo').error)
  const t=board(r,15)
  for(const l of t.segments){
    const pos=position(t,l.start)
    assert.equal(pos.onBoard,l.capacity?12:0)
    assert.equal(t.queue,3)
    if(l.kind==='Cửa')assert.equal(l.end-l.start,20)
  }
  assert.equal(position(t,t.depart+t.seconds).off+t.queue,15)
})
for(const n of scenarios)test('S11 · reproducible census '+n,()=>{
  const list=population(n)
  assert.equal(new Set(list.map(p=>p.id)).size,n)
  for(let h=0;h<24;h++){
    const {counts,positions}=census(list,60*h)
    assert.equal(sum(counts),n);assert.equal(positions.size,n)
    assert.equal(counts.unplaced||0,demand(n).waiting)
    assert.deepEqual(census(list,1440+60*h).counts,counts)
  }
  assert.equal(census(list,420).positions.get('H3P-0375'),'gate')
  assert.equal(census(list,420).positions.get('H3P-0374'),'school')
  assert.equal(census(list,1320).positions.get('H3P-0010'),'work-depot')
  assert.equal(census(list,414,{jam:true}).counts.travelling,undefined)
  assert.equal(census(list,420,{closed:'H3P'}).counts.refuge,Math.min(1000,n/12))
})
test('S11 · closed services, restore after departure and invalid saves',()=>{
  const s=fresh()
  const list=population(s.n)
  assert.equal(census(list,420,{service:'school'}).positions.get('H3P-0374'),'family')
  reserve(s.book,{id:'clinic',d:'H3P',who:'H3P-0375',start:480})
  s.book[0].end=490
  assert.deepEqual(restore(blocks,JSON.stringify(s)).s,s)
  assert.throws(()=>restore(blocks,JSON.stringify({...s,version:0})))
  s.lot.stock.vườn++
  assert.throws(()=>restore(blocks,JSON.stringify(s)))
})
test('S12 · in-flight interruption and replay, delivery and returns',()=>{
  let s=fresh()
  const run=(i,fault={},t=s.t)=>transact(blocks,s.lot,{key:'tx'+i,t,worker:'H3P-0001',fault})
  for(let i=0;i<flow.length;i++){
    if(i===1)assert.equal(run(i,{absent:true}),'Thiếu người')
    if(i===2){
      assert.equal(run(i),'Chưa đến')
      s=restore(blocks,JSON.stringify(s)).s
      assert.equal(s.lot.stock.G1,100)
      assert.equal(run(i,{power:'G'},s.lot.due),'Mất G')
    }
    s.t=Math.max(s.t,s.lot.due)
    assert.equal(run(i),flow[i][3])
    assert.equal(run(i),'Đã ghi')
    assert.equal(sum(s.lot.stock),100)
  }
  assert.deepEqual(s.lot.log[5].via,['A51','K08','K07','K06','K05','K04','H3P'])
  const order={who:'H3P-0375',d:'H3P',t:s.t}
  assert.equal(collect(s.lot,order),'Đã nhận 1 kg')
  assert.equal(collect(s.lot,order),'Đã cấp trước đó')
  assert.equal(sum(s.lot.stock),100)
  assert.deepEqual(restore(blocks,JSON.stringify(s)).s,s)
  assert.equal(s.lot.stock.thu,12)
})
test('S12 · quarantine, scarcity and staffing',()=>{
  const b=batch()
  for(let i=0;i<5;i++)transact(blocks,b,{key:'x'+i,t:600+i*40,worker:'A',reject:true})
  assert.equal(b.stock['cách ly'],100)
  assert.equal(b.log.length,4)
  assert.equal(collect(b,{who:'a',d:'H3P',t:820}),'Chưa có hàng')
  assert.equal(distribution(12000).reduce((a,b)=>a+b.short,0),0)
  assert.equal(distribution(12000,true).reduce((a,b)=>a+b.short,0),130)
  assert.equal(distribution(12000,false,3)[0].short,230)
})
