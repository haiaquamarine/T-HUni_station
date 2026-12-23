import test from 'node:test'
import assert from 'node:assert/strict'
import { driveMounts } from '../src/hull.js'
import { mass, centerMetres, heatBudget, wrench, availableWatts, effectiveArea } from '../src/engineering/budget.js'
import { burn } from '../src/propulsion.js'

test('C2 mass allocation, energy conservation and exposed area', () => {
  assert.equal(mass, 1e14)
  assert.deepEqual(centerMetres.toArray(), [1450, 89.5, 0])
  const b = heatBudget(240e6)
  assert.equal(b.power, b.jet + b.waste)
  assert.ok(b.power < availableWatts && b.requiredArea < effectiveArea)
  assert.ok(heatBudget(240e6, 800).requiredArea > effectiveArea)
  assert.equal(b.flow, 16000)
})

test('C2 nozzle axes and lever arms come from the ship, including residual pitch', () => {
  const mounts = driveMounts()
  const levels = Array(8).fill(1)
  const { rows, force, torque } = wrench(mounts, levels)
  assert.equal(rows.length, 24)
  assert.ok(Math.abs(force.x + burn(1, 1).axialForce) < 1e-5 && Math.abs(force.z) < 1e-7)
  assert.ok(Math.abs(torque.y) < .001 && Math.abs(torque.z) > 1e6)
  levels[0] = 0
  assert.ok(Math.abs(wrench(mounts, levels).torque.y) > 1e9)
})
