import assert from 'node:assert/strict'
import test from 'node:test'
import {portState,portClock,createPort,phases} from '../src/operations/port.js'

test('reserved approach, sealed transfer, hold and continuous loop', () => {
  const all = new Set()
  const port = createPort()
  for (let i=0;i<=1800;i++) {
    const s = portState(i/30)
    all.add(port.display(i/30))
    if (s.transfer) assert.equal(s.gate,1)
    if (s.gate) assert.equal(s.seal,1)
    if (s.seal) assert.deepEqual([s.y,s.z],[0,780])
    assert.ok(s.z>=780 && s.y>=0)
  }
  assert.deepEqual(all,new Set(phases))
  assert.equal(portClock(3,4,true),5)
  assert.equal(portClock(5,100,true),5)
  assert.equal(portClock(5,1,false),6)
  assert.equal(portClock(10,55,true),5)
  assert.deepEqual(portState(60),portState(0))
})
