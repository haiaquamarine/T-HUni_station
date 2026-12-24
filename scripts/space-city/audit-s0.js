// Read-only Mk.III baseline. No rendering, simulation advance or fixture updates.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {locations, levels, plan} from '../../src/interior/layout.js'
import {route, station} from '../../src/interior/network.js'
import {initial, traffic, budget} from '../../src/interior/world.js'
import {location as sector} from '../../src/interior/walk/spatial.js'
import {furnish} from '../../src/interior/walk/details.js'

const read = path => readFileSync(new URL('../../' + path, import.meta.url), 'utf8')
const blocks = locations(read('docs/interior/LOCATIONS.csv'))
const state = initial()
const flow = traffic(state, blocks)
const districts = [...blocks.values()].filter(b => b.type === 'RES')
const local = {
  market:'L01-R06', school:'L06-R01', dining:'L07-R02',
  sport:'L07-R03', clinic:'L08-R01', refuge:'L09-R01'
}
const shared = {
  hospital:'H70-L01-R01', library:'H71-L05-R01',
  sky:'H73-L03-R01', garden:'A1P-L01-R01'
}
const addresses = new Set()
let levelsCount = 0, doors = 0
const beds = new Map()
for(const b of blocks.values()){
  for(const {n} of levels(b)){
    const floor = plan(b,n)
    levelsCount++
    doors += floor.doors.length
    for(const room of floor.rooms){
      assert.ok(!addresses.has(room.id), room.id)
      addresses.add(room.id)
      if(b.type === 'RES' && /^G\d+-R\d+$/.test(room.code))
        beds.set(b.id,(beds.get(b.id) ?? 0)+1)
    }
  }
}

function resolve(id){
  const site = sector(blocks,id,'resident',state)
  assert.equal(site.error,undefined,id)
  assert.equal(site.id,id)
  return site
}
const coverage = []
for(const b of districts){
  const home = b.id + '-L03-G13-R04'
  const start = resolve(home)
  const door = start.p.doors.find(d => d.a === home)
  const destinations = [
    ...Object.values(local).map(suffix => b.id + '-' + suffix),
    ...Object.values(shared)
  ]
  let directions = 0, alternate = 0, blocked = 0
  for(const id of destinations){
    resolve(id)
    for(const [a,z] of [[home,id],[id,home]]){
      const path = route(blocks,a,z,'resident')
      assert.ok(!path.error, a+' → '+z+' '+path.error)
      assert.equal(path.out[0],a)
      assert.equal(path.into.at(-1),z)
      directions++
    }
    const closed = route(blocks,home,id,'resident',{doors:[door.id]})
    assert.ok(closed.error, 'Unexpected exit via closed bedroom door: '+id)
    blocked++
    if(id.startsWith(b.id+'-')){
      const backup = route(blocks,home,id,'resident',{power:'A'})
      assert.equal(backup.out?.at(-1),start.p.coreB,id)
      assert.ok(backup.into[0].endsWith('-B'),id)
      alternate++
    }
  }
  coverage.push({district:b.id,station:station[b.id],beds:beds.get(b.id),
    directions,localViaB:alternate,blockedAtRoom:blocked})
}

// Compare ordered furnishing calls, excluding signage, UI, collision footprints
// and the shell. Equal signatures describe reuse, never proof of visual quality.
const groups = new Map()
for(const n of [1,6,7,8]){
  for(const room of plan(blocks.get('H3P'),n).rooms){
    const site = resolve(room.id)
    const calls = []
    const kit = new Proxy({tone:0,sign(){},screen(){},solid(){}},{
      get:(obj,name)=>obj[name] ?? ((...args)=>calls.push([name,...args]))
    })
    furnish(kit,site,state,{},flow)
    assert.ok(calls.length,room.id)
    const key = JSON.stringify(calls)
    if(!groups.has(key)) groups.set(key,[])
    groups.get(key).push([room.id,room.label])
  }
}
assert.deepEqual(state,initial())
const total = field => coverage.reduce((sum,row)=>sum+row[field],0)
const report = {
  counts:{blocks:blocks.size,levels:levelsCount,rooms:addresses.size,doors,
    districts:districts.length,beds:total('beds'),stations:[...blocks.values()].filter(b=>b.type==='STA').length},
  budgets:[9600,12000,15000].map(n=>budget(n)),
  routes:{role:'resident',from:'L03-G13-R04',local,shared,coverage,
    totals:{directions:total('directions'),localViaB:total('localViaB'),blockedAtRoom:total('blockedAtRoom')}},
  furnishingsH3P:{sampled:[...groups.values()].flat().length,distinct:groups.size,
    groups:[...groups.values()].map(rooms=>rooms.map(pair=>pair.join(' · ')))}
}
if(process.argv.includes('--check')){
  const expected = JSON.parse(read('docs/space-city/evidence/s0.json'))
  assert.deepEqual(report,expected)
  console.log('S0 verified',report.counts,report.routes.totals)
}else console.log(JSON.stringify(report,null,2))
