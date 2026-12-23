import test from 'node:test'
import assert from 'node:assert/strict'
import { swatches, brushedTile } from '../src/materials/finish.js'

test('30 distinct finishes and stable packed linear abrasion', () => {
  assert.equal(new Set(swatches.map(s=>s[0])).size,30)
  for (const [, ,metal,rough] of swatches) assert.ok(metal>=0 && metal<=1 && rough>0 && rough<=1)
  assert.deepEqual(brushedTile().data,brushedTile().data)
})
