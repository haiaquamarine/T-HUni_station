import { PNG } from 'pngjs'
import assert from 'node:assert/strict'

export function compare(actual, expected) {
  const a = PNG.sync.read(actual)
  const b = PNG.sync.read(expected)
  assert.equal(a.width, b.width)
  assert.equal(a.height, b.height)
  let different = 0
  let total = 0
  for (let i = 0; i < a.data.length; i += 4) {
    let peak = 0
    for (let channel = 0; channel < 3; channel++) {
      const diff = Math.abs(a.data[i + channel] - b.data[i + channel])
      total += diff
      peak = Math.max(peak, diff)
    }
    if (peak > 12) different++
  }
  const pixels = a.width * a.height
  const mae = total / (pixels * 3)
  const ratio = different / pixels
  return { different, ratio, mae, pass: ratio <= .005 && mae <= .5 }
}
