import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {locations,resolveAddress,doorPath,levels,plan} from '../src/interior/layout.js'
import {network,route,stops} from '../src/interior/network.js'
import {initial,lockStatus,stepLock,budget,advance,traffic,telemetry,moveLot,sendReturn,
  shelters,incidents,demonstrate} from '../src/interior/world.js'

const csv=readFileSync('docs/interior/LOCATIONS.csv','utf8')
const blocks=locations(csv)
const home='H3P-L03-G13-R04'
const get=str=>resolveAddress(blocks,str)
const trip=(a,b,fault={})=>route(blocks,a,b,'resident',fault)
test('I1 · validate metres, codes, bounded beds and unknown mass',()=>{
  assert.throws(()=>locations(csv+'\n'+csv.split('\n')[1]))
  assert.throws(()=>locations(csv.replace('x_m','x_km')))
  assert.equal(blocks.size,66)
  const {summary:s,checks}=JSON.parse(readFileSync('docs/interior/evidence/audit.json'))
  assert.equal(checks.length,66)
  assert.equal(s.roomMassKg,null)
  assert.deepEqual(s.conflicts,[])
  assert.ok(checks.every(c=>c.remaining>0))
  assert.deepEqual([9600,12000,15000].map(n=>budget(n).free),[2400,0,-3000])
})
test('I2/I6 · every level and both sides resolve, school, farm and shelter dimensions',()=>{
  const beds=new Set(),doors=new Set()
  for(const b of blocks.values())for(const l of levels(b)){
    const p=plan(b,l.n)
    assert.equal(get(p.prefix).p.level.n,l.n)
    const ids=new Set([p.coreA,p.coreB,...p.rooms.map(r=>r.id),...p.aisles.map(a=>a.id),p.prefix+'-H'])
    for(const d of p.doors){
      assert.ok(!doors.has(d.id)&&ids.has(d.a)&&ids.has(d.to))
      doors.add(d.id)
      assert.ok(d.u>=0&&d.u<=p.width&&d.v>=0&&d.v<=p.height)
    }
    if(b.type==='RES'&&l.n>=2&&l.n<=5)for(const r of p.rooms)beds.add(r.id)
  }
  assert.equal(beds.size,12000)
  assert.equal(doors.size,17000)
  for(const [addr,area] of [['H3M-L06-R02',108],['H3P-L09-R04',4800],['A2M-L04-R02',6000]]){
    const {room:r}=get(addr)
    assert.equal(r.w*r.h,area)
  }
  assert.equal(get('H3M-L03-G13-R04').room.z,-1204)
  assert.equal(get('H3M-L03-G26-R04'),null)
})
test('I2 · R04 single point of failure, school return on B',()=>{
  const {p,room:r}=get(home.toLowerCase())
  assert.deepEqual([r.x,r.y,r.z],[-3496.8,638,1196])
  const door=p.doors.find(d=>d.a===home)
  for(const core of [p.coreA,p.coreB]){
    assert.equal(doorPath(p,home,core)[1],'H3P-L03-G13')
    assert.equal(doorPath(p,home,core,new Set([door.id])),null)
  }
  assert.ok(trip('F01',home,{doors:[door.id]}).error)
  assert.equal(trip(home,'H3P-L06-R01').out.at(-1),p.coreA)
  assert.equal(trip('H3P-L06-R01',home,{power:'A'}).into[0],p.coreB)
})
test('I2/I5 · route endpoints, closures and role boundaries',()=>{
  assert.equal(trip('F01-L02-R03',home).into.at(-1),home)
  assert.equal(trip('F01-L02-R07','K10').legs[0].track,'B')
  assert.ok(trip('F01-L02-R01','K10').error)
  assert.ok(trip('K10',home,{closed:'K10'}).error)
  assert.equal(trip('H3P','K03',{closed:'K04'}).legs[0].to,'H2P')
  assert.ok(trip('K10','K04',{power:'A'}).legs.every(l=>l.track==='B'))
  assert.ok(route(blocks,'F01','F03','cargo').legs.every(l=>l.track==='G'))
  assert.ok(route(blocks,'F01',home,'cargo').error)
  assert.deepEqual(route(blocks,'H4M-L08-R09','H70-L01-R01','aid').legs.map(l=>l.to),['K05','H70'])
  assert.ok(route(blocks,'K01','C01','guest').error)
  assert.ok(!route(blocks,'K01','C01-L05-R01','crew').error)
})
test('I4 · no simultaneous open doors, obstacle, sensor loss and explicit recovery',()=>{
  const s=initial()
  stepLock(s);stepLock(s)
  s.fault.obstacle=true
  assert.ok(!stepLock(s)&&!lockStatus(s).target)
  s.fault.obstacle=false
  stepLock(s)
  s.fault.sensor=true
  assert.equal(lockStatus(s).target,null)
  assert.ok(!stepLock(s)&&s.inside===1)
  s.fault.sensor=false
  advance(s,300)
  assert.equal(s.lock,3)
  for(let i=0;i<12;i++){
    assert.ok(stepLock(s))
    const k=lockStatus(s)
    assert.ok(!(k.source&&k.target))
  }
  assert.equal(s.delivered,3)
})
test('I5 · 13 stations, 12 links both ways per line and five intermediate stops',()=>{
  for(const track of ['A','B','G']){
    const links=network(blocks,track==='G'?'cargo':'resident')
    const legs=stops.flatMap(id=>links.get(id).filter(l=>l.track===track&&l.kind==='Đường tàu'))
    assert.equal(legs.length,24)
    assert.ok(legs.every(l=>Math.abs(stops.indexOf(l.from)-stops.indexOf(l.to))===1))
  }
  for(const [a,b] of [['K10','K04'],['K04','K10']]){
    const j=trip(a,b)
    assert.deepEqual([j.rail,j.railSeconds],[7000,450])
  }
})
test('I6 · available shelter seats only, smoke excludes transfers',()=>{
  const s=initial()
  s.fault.refuge=true
  assert.deepEqual(shelters(s,blocks).transfers,[{target:'H2P',seats:200},{target:'H4P',seats:200}])
  s.fault.smoke='H3P'
  assert.equal(shelters(s,blocks).missing,400)
})
test('I7 · isolate farm, retain separate return until G is clean and open',()=>{
  const s=initial()
  s.fault.farm=true
  assert.ok(!moveLot(s,blocks))
  assert.equal(budget(12000,s.fault).loss,48)
  assert.equal(budget(12000).loss,24)
  s.fault.farm=false
  for(let i=0;i<4;i++)assert.ok(moveLot(s,blocks))
  assert.ok(!moveLot(s,blocks)&&!sendReturn(s,blocks))
  s.clean=true
  s.fault.power='G'
  assert.ok(!sendReturn(s,blocks))
  delete s.fault.power
  assert.ok(sendReturn(s,blocks)&&!sendReturn(s,blocks))
})
test('I8/I9 · independent data, robot-only navigation and read-only propulsion',()=>{
  const s=initial()
  advance(s,15);s.fault.signal=true;advance(s,10)
  assert.equal(s.lastData,15)
  s.backup=true;advance(s,10)
  assert.equal(s.lastData,35)
  for(const [from,to] of [['C04','N01'],['T30','D2P'],['T30','D1M'],['P30','P1P']]){
    assert.ok(!route(blocks,from,to,'robot').error)
    assert.ok(route(blocks,from,to,'crew').error)
  }
  const data=Object.freeze({offline:3,power:42})
  const banks=telemetry(s,data)
  assert.equal(banks.reduce((sum,o)=>sum+o.nozzles,0),24)
  assert.equal(banks[3].status,'Cô lập')
  assert.ok(telemetry(s,{hot:true}).every(b=>b.status==='Ngắt nhiệt'))
})
test('I10 · time jumps, closures and district totals conserve people',()=>{
  for(const n of [9600,12000,15000]){
    const s=initial(n),fast=initial(n)
    for(let i=0;i<15;i++)advance(s,60)
    advance(fast,900)
    assert.deepEqual(traffic(s,blocks),traffic(fast,blocks))
    assert.equal(s.boarded,1200)
    s.fault.closed='K04'
    advance(s,10)
    assert.equal(s.boarded,1200)
    advance(s,28800)
    const t=traffic(s,blocks)
    assert.equal(t.queue,1200)
    assert.equal(t.districts.reduce((a,b)=>a+b.present,0)+t.unassigned+t.queue+t.boarded,n)
  }
})
test('I10 · repeatable S01–S10 with incident log and expected result',()=>{
  const expected=[/Nghỉ/,/Đón/,/B thay A/,/Cô lập H3P/,/H4P \+200/,/672000/,/A51/,/Chưa rõ/,/C01.*D2P/,/RT-01 chờ/]
  for(const [i,k] of Object.keys(incidents).entries()){
    const demo=demonstrate(blocks,k)
    assert.deepEqual(demo,demonstrate(blocks,k))
    assert.match(demo.outcome,expected[i])
    assert.equal(demo.s.log[0].event,k+' · '+demo.outcome)
    if(k==='S07')assert.equal(demo.s.seconds,0)
  }
})
