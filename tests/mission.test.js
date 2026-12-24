import test from 'node:test'
import assert from 'node:assert/strict'
import {initial,spec,advance,audit,report,restoreMission,waterTrial,conditions,keys,cases} from '../src/city/mission.js'
import {sample,shots,frames,length} from '../src/city/film.js'
import {population} from '../src/city/people.js'
import {scenarios,ids} from '../src/city/plan.js'

test('S13 · service water reproduces Mk.III, garden is a separate load',()=>{
  assert.deepEqual(waterTrial(12000),{request:240000000,returned:216000000,makeup:24000000})
  assert.equal(waterTrial(12000,80).makeup,48000000)
  for(const rate of [80,90,95]){
    const a=advance(initial(12000,'base',{rate}),1)
    const r=audit(a)
    assert.equal(r.output.water-r.input.water,waterTrial(12000,rate).makeup+12*48000)
  }
})
test('S13 · hand calculation, 1000 people, first day',()=>{
  const s=advance(initial(),1),z=s.zones[0]
  assert.deepEqual(z.input,{water:18000000,gas:980000,food:1000000,feed:0,
    power:60057600,heat:60057600,waste:250000,parts:0})
  assert.deepEqual(z.output,{water:20048000,gas:1000000,food:1000000,feed:20000,
    power:60057600,heat:60057600,waste:0,parts:0})
  assert.equal(z.stock.heat,0)
  advance(s,1)
  assert.equal(z.reclaimed,17500)
  assert.equal(z.discard,232500)
  assert.equal(z.stock.feed,spec.initial.feed-40000+17500)
  assert.equal(report(s).hours,0)
})
test('S13 · farm, maintenance and power experiments are independent',()=>{
  const experiment=loss=>report(advance(initial(12000,'base',{loss}),40))
  const a=experiment('farm')
  assert.equal(a.first.day,31);assert.equal(a.first.district,'H3P')
  assert.equal(a.missing.food,10000000)
  assert.equal(a.hours,240)
  assert.equal(experiment('maintenance').missing.food,230000*12*40)
  assert.equal(experiment('power').missing.power,(60057600-34000000)*40*12-12*12000000)
})
test('S13 · internal transfers cancel, corrupt books fail',()=>{
  const a=advance(initial(),365)
  const {total,output}=audit(a)
  assert.equal(total.parts+a.depot+output.parts,12*140+3000)
  for(const k of keys){
    const mutated=structuredClone(a)
    mutated.zones[3].stock[k]++
    assert.throws(()=>audit(mutated))
  }
  a.depot--;assert.throws(()=>audit(a))
})
test('S14 · monthly checks, deterministic maintenance, save/restore and clock independence',()=>{
  const s=advance(initial(12000,'repair'),59)
  assert.equal(s.first,null)
  const saved=JSON.stringify(s)
  const restored=restoreMission(saved)
  advance(restored,1)
  assert.equal(restored.hours,24);assert.equal(restored.first.day,60)
  assert.ok(restored.events.missed>=s.events.missed)
  advance(restored,60)
  assert.equal(restored.hours,60*24);assert.equal(restored.firstRecovery.day,120)
  assert.deepEqual(advance(restored,245),advance(initial(12000,'repair'),365))
  assert.deepEqual(restoreMission(JSON.stringify(restored)),restored)
  const corrupt=JSON.parse(saved);corrupt.events.maintenance++
  assert.throws(()=>restoreMission(JSON.stringify(corrupt)))
  assert.throws(()=>initial(12001));assert.throws(()=>initial(12000,'other'))
  assert.throws(()=>advance(s,-1));assert.throws(()=>advance(s,10950))
})
test('S14 · shortened step repeats events once, bounds lag and records deviation',()=>{
  for(const scenario of Object.keys(cases)){
    const simulate=steps=>advance(initial(12000,scenario,{steps}),150)
    const day=simulate(1),quarter=simulate(4)
    assert.deepEqual(day.events,quarter.events)
    assert.equal(day.depot,quarter.depot)
    if(scenario==='base'){
      assert.equal(audit(day).total.water,audit(quarter).total.water)
      assert.equal(audit(day).total.waste-audit(quarter).total.waste,187500*12)
    }
    assert.ok(Math.abs(day.hours-quarter.hours)<=24)
    assert.ok(quarter.zones.every(z=>keys.every(k=>z.stock[k]>=0)))
  }
})
test('S14 · 36 checkpoints with unchanged census, service status distinct from autonomy',()=>{
  for(const n of scenarios){
    const residents=population(n)
    for(const id of ids)assert.equal(residents.filter(p=>p.d===id).length,n/12)
    for(const k of Object.keys(cases)){
      const s=initial(n,k)
      for(const years of [1,10,30]){
        advance(s,365*years-s.day)
        const r=report(s)
        assert.equal(r.autonomy,null)
        assert.equal(r.bedsMissing,residents.filter(p=>!p.bed).length)
        assert.ok(r.hours<=years*365*24)
        if(k==='base'&&n===12000)assert.equal(r.first,null)
        if(k==='repair'&&years===30&&n===12000){
          assert.equal(r.firstRecovery.day,120)
          assert.ok(r.zoneHours.gas>0)
        }
        if(n===15000)assert.equal(r.first.key,'beds')
      }
    }
  }
})
test('S15 · camera continuity within each shot and cut boundaries',()=>{
  assert.equal(frames,432)
  assert.throws(()=>sample(frames));assert.throws(()=>sample(-1))
  for(const [i,s] of shots.entries()){
    const start=i*length
    assert.deepEqual(sample(start).eye,s.from)
    for(let j=1;j<length;j++){
      const p=sample(start+j),q=sample(start+j-1)
      assert.equal(p.index,i)
      assert.ok(Math.hypot(...p.eye.map((a,k)=>a-q.eye[k]))<.15)
    }
  }
})
