import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { burn } from '../src/propulsion.js'
import { createStation, dockFrame, hullFrame, hullPoint } from '../src/hull.js'

test('hull is symmetric about the centerline and has outward normals', () => {
  for (let x = -12.36; x < 12.45; x += .21) {
    for (let a = -1.55; a <= 1.55; a += .07) {
      const { position, normal, quaternion } = hullFrame(x, a)
      const mirror = hullPoint(x, Math.PI - a)
      assert.ok(Math.abs(mirror.z + position.z) < 1e-8)
      assert.ok(Math.abs(mirror.y - position.y) < 1e-8)
      assert.ok(normal.y * position.y + normal.z * position.z > 0)
      assert.ok(Math.abs(quaternion.length() - 1) < 1e-6)
    }
  }
  for (const side of [-1, 1]) {
    const { quaternion } = dockFrame(side)
    const approach = new THREE.Vector3(0, 0, 1).applyQuaternion(quaternion)
    assert.ok(approach.z * side > .96)
    assert.equal(approach.y, 0)
  }
})

test('full and half power, coast, clipping and time units', () => {
  const full = burn(1, 3600)
  assert.ok(Math.abs(full.axialForce - 240e6 / Math.hypot(1, .08)) < .01)
  assert.ok(Math.abs(full.deltaV - .0086125) < .000001)
  assert.equal(burn(.5, 3600).deltaV, burn(1, 1800).deltaV)
  assert.equal(burn(1, 0).deltaV, 0)
  assert.equal(burn(-1, 3600).deltaV, 0)
  assert.deepEqual(burn(2, 3600), full)
})

test('assembled envelope, finite transforms and 24 controllable nozzles', t => {
  // Skip texture painting only. Use the production meshes, UVs and transforms.
  const noop = () => {}
  const gradient = () => ({ addColorStop: noop })
  const ctx = {
    fillRect: noop, createRadialGradient: gradient, createLinearGradient: gradient,
    translate: noop, save: noop, restore: noop, scale: noop, canvas: {},
    getImageData: () => ({ data: [] }), putImageData: noop,
  }
  globalThis.document = { createElement: () => ({ getContext: () => ctx }) }
  t.after(() => { delete globalThis.document })
  const { station, setDrive } = createStation()
  const bounds = new THREE.Box3()
  const lamps = []
  setDrive(0)
  station.traverse(mesh => {
    if (mesh.isSprite && mesh.material.opacity === 0) lamps.push(mesh)
    if (!mesh.isMesh) return
    assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite))
    if (mesh.isInstancedMesh) {
      assert.ok(mesh.instanceMatrix.array.every(Number.isFinite))
      mesh.computeBoundingBox()
      bounds.union(mesh.boundingBox)
    } else {
      mesh.geometry.computeBoundingBox()
      bounds.union(mesh.geometry.boundingBox)
    }
  })
  const dims = bounds.getSize(new THREE.Vector3())
  assert.ok(dims.distanceTo(new THREE.Vector3(25, 7.5, 15)) < .15)
  assert.equal(lamps.length, 24)
  setDrive(1)
  assert.ok(lamps.every(lamp => lamp.material.opacity >= 1 && lamp.position.x > 9))
})
