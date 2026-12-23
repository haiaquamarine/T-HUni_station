import test from 'node:test'
import assert from 'node:assert/strict'
import { sequence, cuts, duration, fps } from '../src/cinematic/sequence.js'
import { createDeckLayout } from '../src/maintenance.js'
import { hullPoint } from '../src/hull.js'

test('nine repeatable shots at 24 fps stay outside the bare shell', () => {
  const deck = createDeckLayout(), pose = sequence(deck)
  assert.equal(cuts.length,9)
  assert.equal(duration,230)
  let prior
  for (let frame=0; frame<=duration*fps;frame++) {
    const time = frame/fps, p = pose(time)
    const {x,y,z} = p.position
    assert.ok([x,y,z,p.focus,p.exposure,p.fov].every(Number.isFinite))
    assert.ok(p.focus>.00062 && p.fov>=20 && p.fov<60)
    assert.ok(Math.abs(p.position.clone().sub(p.target).normalize().dot(p.up))<.996)
    assert.ok(Math.abs(x)>12.49 || Math.abs(z)>hullPoint(x,.063,false).z ||
      Math.abs(y)>Math.abs(hullPoint(x,Math.sign(y)*Math.PI/2,false).y),String(time))
    if (prior?.shot===p.shot) {
      assert.ok(p.position.distanceTo(prior.position)<.32, String(time))
      if (p.shot.index===7) assert.ok(p.focus>=prior.focus)
    }
    prior=p
  }
  for (const [i,shot] of cuts.entries()) {
    const end = (cuts[i+1]?.start??duration)-1/fps
    for (const t of [shot.start,(shot.start+end)/2,end]) assert.deepEqual(pose(t),pose(t))
  }
  assert.ok(pose(155).position.distanceTo(deck.facePosition)<1e-10)
  assert.ok(pose(199.999).position.distanceTo(pose(200).position)<.00001)
  assert.equal(pose(135).drive,0)
  assert.equal(pose(145).drive,1)
})
