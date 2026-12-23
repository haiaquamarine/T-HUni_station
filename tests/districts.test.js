import test from 'node:test'
import assert from 'node:assert/strict'
import { blueprints, families } from '../src/architecture/districts.js'
test('C4: distinct variants with mounting, service and access envelopes', () => {
  assert.equal(families.length, 12)
  assert.equal(new Set(blueprints.map(p => p.id)).size, 36)
  assert.equal(new Set(blueprints.map(p => p.district)).size, 6)
  for (const p of blueprints) {
    assert.ok(p.doors >= 2 && p.radius <= 1 && Math.hypot(...p.port) < p.clearance)
  }
})

import { kits } from '../src/engineering/gantry.js'
test('C5 service rail sizes and spacing', () => {
  assert.equal(new Set(kits.map(k => k.id)).size, 100)
  for (const kit of kits) assert.ok(kit.widthM < kit.pitchM && kit.depthM <= 10)
})
