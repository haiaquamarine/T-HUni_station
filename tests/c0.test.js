import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { PNG } from 'pngjs'
import { PerspectiveCamera } from 'three'
import { createStation } from '../src/hull.js'
import { createDeckLayout } from '../src/maintenance.js'
import { createPresets } from '../src/cinematic/presets.js'
import { cameraSettings, views } from '../scripts/camera-settings.js'
import { measureStation } from '../scripts/station-metrics.js'
import { compare } from './visual/compare.js'

const fixture = file => readFileSync(new URL('../docs/reference/c0/' + file, import.meta.url))

test('exterior buffers, counts and envelope match the Mk.II assembly', () => {
  assert.deepEqual(measureStation(createStation), JSON.parse(fixture('../c10/station.json')))
})

test('nine camera poses match Mk.II, with a complete set of nonempty reference images', () => {
  assert.deepEqual(cameraSettings(), JSON.parse(fixture('../c1/cameras.json')))
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
  const ids = [...html.matchAll(/data-view="([^"]+)"/g)].map(match => match[1])
  assert.deepEqual(ids.sort(), [...views].sort())
  for (const view of views) {
    const { width, height, data } = PNG.sync.read(fixture(view + '.png'))
    assert.deepEqual([width, height], [960, 540])
    assert.ok(data.some((v, i) => i % 4 !== 3 && v > 100), view)
  }
})

test('metre deck coordinates and the dynamic person preset preserve zoom continuity', () => {
  const deck = createDeckLayout()
  assert.ok(Math.abs(deck.world(0, 0, 0).distanceTo(deck.world(1, 0, 0)) - .001) < 1e-10)
  const camera = new PerspectiveCamera(25, 16 / 9)
  const preset = createPresets(camera, deck)
  camera.position.copy(preset('overview').position)
  for (const view of ['person', 'face', 'deck']) assert.equal(preset(view).target, deck.faceTarget)
  const person = preset('person')
  assert.ok(person.position.equals(camera.position))
  assert.equal(person.fov, camera.fov)
  assert.ok(person.nearLimit < deck.facePosition.distanceTo(deck.faceTarget))
  camera.aspect = 390 / 844
  assert.ok(preset('overview').position.length() > camera.position.length())
})

test('pixel comparison accepts identical PNGs and rejects a different camera', () => {
  const original = fixture('overview.png')
  assert.deepEqual(compare(original, original), { different: 0, ratio: 0, mae: 0, pass: true })
  assert.equal(compare(original, fixture('top.png')).pass, false)
})
