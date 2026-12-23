import { test } from 'node:test'
import assert from 'node:assert/strict'
import { hullPoint, sockets, hullFrame } from '../src/hull.js'

test('C1 smooth spine, closed seam and eight intact recessed engine seats', () => {
  for (const [x, a] of sockets) for (const angle of [a, Math.PI - a]) {
    const p = hullPoint(x, angle)
    assert.ok(p.distanceTo(hullPoint(x, angle, false).setX(0).multiplyScalar(.79).setX(x)) < 1e-9)
  }
  for (let i = 0; i <= 300; i++) {
    const x = 24.98 * i / 300 - 12.49
    assert.ok(hullPoint(x, 0).distanceTo(hullPoint(x, Math.PI * 2)) < 1e-10)
    for (let j = 0; j < 96; j++) {
      const { normal, position } = hullFrame(x, j * Math.PI / 48)
      assert.ok(normal.dot(position.setX(0)) > 0)
    }
  }
})
