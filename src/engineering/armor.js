import { Quaternion, Vector3 } from 'three'
import { randomSequence } from '../core/random.js'

const turn = a => new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), a)

// Service strips occupy a small fraction of the shell. Layer 0 is exposed
// framing inside each inspection bay, layer 1 is the continuous pressure hull.
export const strips = [
  [-11.26, -8.85, .69], [-9.78, -5.2, -.43], [-5, -2.5, -.94],
  [-3.5, .18, -.66], [-1.73, 3.8, -1.22], [2.3, 6.5, .72],
  [4.8, 7.98, -.55], [5.6, 8.3, .41], [8.3, 10.65, .20],
  [8.4, 10.2, -.21], [7.84, 9.36, 1.34], [-1.7, 1.95, .32],
]

export function serviceStrips(part, m, wrap, side) {
  const rng = randomSequence(side > 0 ? 2423 : 1913)
  for (const [start, end, a] of strips) {
    for (let x = start; x < end - .27;) {
      const pitch = Math.min(.31 + .36 * rng(), end - x)
      const f = wrap(x + pitch / 2, a)
      const width = .17 + .12 * rng()
      const add = (key, mat, ...args) => part(f, key, mat, ...args)
      // Isolation blanket, two stringers, reveal and clipped corner plates.
      add('strip', m.black, 0, .015, 0, pitch * .98, .068, width * 1.23)
      for (const sign of [-1, 1]) {
        add('strip', m.gunmetal, 0, .056, sign * width * .55, pitch * .99, .06, .032)
        add('strip', m.casing, 0, .091, sign * width * .55, pitch * .957, .013, .028)
      }
      if (rng() < .68) {
        const mat = rng() > .25 ? m.casing : m.armor
        add('chamfer', mat, 0, .071, 0, pitch * .93, .068, width * .98)
        add('strip', m.gunmetal, pitch * .17, .107, 0, pitch * .38, .008, width * .69)
        for (let j = 0; j < 5; j++) {
          add('strip', m.casing, pitch * (.035 + .065 * j), .115, 0, .011, .013, width * .65)
        }
        for (const sign of [-1, 1]) {
          add('pipe', m.bright, -.34 * pitch, .11, sign * width * .32, .019, .012, .019)
        }
        add('strip', m.brass, -.23 * pitch, .108, -.05, pitch * .09, .01, .018, turn(.42))
      } else {
        for (let j = -1; j < 2; j++) {
          add('strip', j === 0 ? m.rust : m.casing, 0, .065, j * .048, pitch, .024, .027)
        }
        for (const sign of [-1, 1]) {
          add('strip', m.armor, sign * pitch * .3, .092, 0, .04, .044, width * 1.12)
          add('strip', m.dim, sign * pitch * .14, .055, .08, .029, .018, .015)
        }
      }
      x += pitch
    }
  }

  // Dock reinforcements outside the approach lane, not across the opening.
  for (const x of [1.65, 1.82, 5.02, 5.17]) {
    for (let j = 0; j < 10; j++) {
      const f = wrap(x, -.63 + j * .049)
      part(f, 'strip', m.gunmetal, 0, .031, 0, .137, .131, .163)
      part(f, 'strip', j % 4 === 1 ? m.brass : m.armor, 0, .101, 0, .077, .039, .158)
    }
  }
}
