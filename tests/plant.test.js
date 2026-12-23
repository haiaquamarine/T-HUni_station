import test from 'node:test'
import assert from 'node:assert/strict'
import { plant, phases } from '../src/engineering/plant.js'
import { burn } from '../src/propulsion.js'

test('fixed step ignition, controlled stop and inertia', () => {
  const advance = plant()
  const seen = new Set([advance(0,0).phase])
  for (let i=0;i<240;i++) seen.add(advance(1/30,1).phase)
  for (let i=0;i<120;i++) seen.add(advance(1/30,0).phase)
  assert.deepEqual(seen,new Set(phases))
  const coast = advance(0,0)
  assert.ok(coast.velocity>0)
  assert.equal(advance(10,0).velocity,coast.velocity)
  const ref = plant()(9,.42)
  for (const fps of [15,24,60,144]) {
    const run = plant()
    for (let i=0;i<fps*9;i++) run(1/fps,.42)
    assert.deepEqual(run(0,.42),ref)
  }
})

test('nominal axial force, asymmetric trip, power cap and thermal interlock', () => {
  for (const p of [0,.42,1]) {
    const run = plant(p)
    assert.ok(Math.abs(run(1,p).force.x + burn(p,1).axialForce)<1e-5)
  }
  const run = plant(1)
  const broken = run(1,1,{offline:3})
  assert.ok(Math.abs(broken.force.z)>1e6)
  assert.equal(broken.levels[3],0)
  assert.equal(run(1,1,{supply:6e11}).power,6e11)
  const derated = plant(.42)(1,1,{offline:0,supply:6e11})
  assert.equal(derated.power,6e11)
  assert.equal(derated.flow,4000)
  assert.equal(run(1,1,{fault:true}).flow,0)
})
