import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {locations,levels} from '../src/interior/layout.js'
import {initial,demonstrate,traffic} from '../src/interior/world.js'
import {landing,lobby,home,location,move,clear,confirmLock,gates,journey,addSolid} from '../src/interior/walk/spatial.js'
import {dock,station,shell} from '../src/interior/walk/structure.js'
import {furnish} from '../src/interior/walk/details.js'

const blocks=locations(readFileSync('docs/interior/LOCATIONS.csv','utf8'))
// Exercise the same collision primitives as the renderer without WebGL.
function sector(address,s=initial(),role='crew'){
  const p=location(blocks,address,role,s)
  assert.ok(!p.error,address+' '+p.error)
  const k=new Proxy({solid:(...args)=>addSolid(p,...args)},{get:(o,id)=>o[id]||(()=>{})})
  const t=traffic(s,blocks)
  shell(k,p)
  if(p.lock)dock(k,p,s,{})
  if(p.platform)station(k,p,s,t,'A')
  furnish(k,p,s,{},t)
  return p
}
test('I4 · closed leaves stop fast motion, measured patient transfer and confirmed handover',()=>{
  const s=initial(),pos={x:0,y:1.62,z:6}
  let site=sector(landing,s)
  move(site,pos,0,200,-40)
  assert.ok(pos.z>0&&pos.y<=2.1)
  pos.z=5
  assert.ok(confirmLock(s,{},pos)&&confirmLock(s,{},pos))
  assert.deepEqual(gates(s),{outer:true,inner:false,label:'Đón'})
  assert.ok(!confirmLock(s,{},pos))
  site=sector(landing,s)
  for(let i=0;i<90;i++)assert.ok(clear(site,0,5-i/10,.45,1.2))
  move(site,pos,0,-30,-9)
  assert.ok(pos.y>=.76)
  assert.ok(confirmLock(s,{},pos))
  site=sector(landing,s)
  for(let i=0;i<=90;i++){
    const a=i*Math.PI/180
    assert.ok(clear(site,0,-4,.45*Math.cos(a)+1.2*Math.sin(a),1.2*Math.cos(a)+.45*Math.sin(a)))
  }
  move(site,pos,0,0,-80)
  assert.ok(pos.z> -8)
  pos.z=-4
  assert.ok(confirmLock(s,{},pos))
  site=sector(landing,s)
  for(let i=0;i<=110;i++)assert.ok(clear(site,0,-4-i/10,.45,1.2))
  move(site,pos,0,0,-7)
  assert.ok(confirmLock(s,{},pos))
  assert.equal(s.delivered,1)
  assert.ok(journey(blocks,lobby,'K10-L02','resident',s).legs.length)
  assert.ok(journey(blocks,'K10-L02',lobby,'resident',s).legs.length)
})
test('I4/I10 · loss of clearance, obstacle and missing sensor freeze all crossings',()=>{
  for(const code of ['S01','S02','S08']){
    const {s}=demonstrate(blocks,code)
    const before=structuredClone(s)
    assert.ok(!gates(s).inner&&!gates(s).outer)
    assert.equal(confirmLock(s,{}, {z:-4}),false)
    assert.equal(clear(sector(landing,s),0,0),false)
    assert.deepEqual(s,before)
  }
  assert.equal(confirmLock(initial(),{film:true},{z:5}),false)
  assert.equal(confirmLock(initial(),{busy:true},{z:5}),false)
})
test('I5 · track loss, role and blocked destination survive fast segment selection',()=>{
  const {s}=demonstrate(blocks,'S03')
  const j=journey(blocks,'K10-L02','K04-L02','resident',s)
  assert.deepEqual([j.waypoints.length,j.rail,j.railSeconds],[7,7000,450])
  assert.equal(j.legs.at(-1).track,'B')
  s.fault.closed='K04'
  assert.ok(location(blocks,'K04-L02','resident',s).error)
  assert.ok(location(blocks,'K10-L00','resident',s).error)
  assert.ok(location(blocks,'K10-L02','cargo',s).error)
})
test('I6 · both sides and both rows, one open room at a time',()=>{
  for(const block of ['H3P','H3M']){
    for(const id of ['01','04','05','06','10']){
      const p=sector(block+'-L03-G13-R'+id)
      assert.deepEqual(p.cores,['A','B'])
      const [x,y,z]=p.start
      const pos={x,y,z}
      assert.ok(clear(p,x,z))
      move(p,pos,0,0,-z)
      assert.ok(Math.abs(pos.z)<.01)
      assert.ok(!clear(p,x,-Math.sign(z)*2))
    }
  }
  const s=initial()
  s.fault.doors=['H3P-L03-D148']
  assert.ok(location(blocks,home,'resident',s).error)
})
test('I7–I10 · data isolation, robot access and model origin for all sectors',()=>{
  const s=initial(),before=structuredClone(s)
  for(const id of ['C01-L05','D2P-S00','N01-S00'])assert.ok(location(blocks,id,'guest',s).error)
  for(const b of blocks.values()){
    for(const l of levels(b)){
      const id=b.id+'-'+l.code
      const p=sector(id,s,b.pressure==='V'?'robot':b.type==='STA'&&l.n===0?'cargo':'crew')
      const [x,,z]=p.start
      assert.ok(clear(p,x,z),id)
      assert.ok(p.solids.every(v=>v.every(Number.isFinite)),id)
    }
  }
  for(const code of ['S04','S06']){
    const demo=demonstrate(blocks,code)
    assert.ok(location(blocks,code==='S04'?home:'A2M-L01','crew',demo.s).error)
  }
  assert.deepEqual(s,before)
})
