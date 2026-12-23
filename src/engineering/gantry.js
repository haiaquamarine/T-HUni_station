import { Quaternion, Vector3 } from 'three'

const groups = ['valve', 'power', 'brace', 'rail', 'exchanger', 'sensor', 'bogie', 'beacon', 'aerial', 'clamp']
// Ten sizes per interface. The envelopes include foot clearance in metres.
// Anchor is the foot on the rail; +Y points away from the rail.
export const kits = groups.flatMap((family, index) => Array.from({ length: 10 }, (_, i) => ({
  id: family + '-' + (i + 1), family, index, widthM: 6 + i * 1.3,
  depthM: 5 + (i % 3) * 2, ribs: 2 + i % 4, pitchM: 32, foot: [0, 0, 0],
})))

const along = new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), Math.PI / 2)
const diagonal = new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), .67)
function assemble(add, m, kit) {
  const w = kit.widthM, d = kit.depthM
  add('strip', m.casing, 0, 1, 0, w, 2, d)
  switch (kit.family) {
    case 'valve':
      add('pipe', m.rust, 0, 4, 0, 4, w, 4, along)
      add('pipe', m.bright, 0, 7, 0, 1, 5, 1)
      add('ring', m.brass, 0, 9, 0, 5, 4, 5)
      break
    case 'brace':
      add('strip', m.armor, 0, 5, 0, 1.5, 10, d * .67, diagonal)
      add('strip', m.bright, 0, 9, 0, w, 1, d)
      break
    case 'beacon':
    case 'sensor':
    case 'aerial': {
      const height = kit.family === 'aerial' ? w : 5
      add('pipe', m.bright, 0, height / 2 + 2, 0, 1.1, height, 1.1)
      add('sphere', kit.family === 'beacon' ? m.warm : m.optic, 0, height + 2, 0, 4, 4, 4)
      if (kit.family === 'aerial') add('strip', m.armor, 0, height, 0, w, .4, .4)
      break
    }
    case 'rail':
    case 'clamp':
      for (const s of [-1, 1]) add('strip', m.bright, s * w * .4, 4, 0, 1, 5, d * .7)
      add('strip', kit.family === 'rail' ? m.brass : m.armor, 0, 6.5, 0, w, 1, kit.family === 'rail' ? .5 : d)
      break
    default:
      add('strip', kit.family === 'power' ? m.rust : m.gunmetal, 0, 4, 0, w * .94, 4, d)
      for (let k = 0; k < kit.ribs; k++) {
        const x = ((k + .5) / kit.ribs - .5) * w
        if (kit.family === 'bogie') add('pipe', m.black, x, 6, 0, 2, 2, 2)
        else add('strip', m.armor, x, 6, 0, .6, kit.family === 'power' ? 1.4 : 5, d)
      }
  }
  for (const s of [-1, 1]) add('pipe', m.bright, w * s * .41, 2, d * .41, .68, .64, .68)
}

export function gantry(part, m, frame) {
  // Coordinates are metres in the unscaled dock transform. Two manifolds
  // connect the outboard feed cabinets; saddle pairs span the adjacent ribs.
  const fit = (x0, y0, z0) => (shape, mat, x, y, z, w, h, d, q) =>
    part(frame, shape, mat, (x0 + x) / 1000, (y0 + y) / 1000, (z0 + z) / 1000,
      w / 1000, h / 1000, d / 1000, q)
  const add = fit(0, 0, 0)
  for (const side of [-1, 1]) {
    const y = side > 0 ? 408 : -437
    add('strip', m.gunmetal, 0, y, 494, 1900, 36, 234)
    for (const s of [-1, 1]) {
      add('chamfer', m.casing, s * 901, y, 569, 136, 125, 206)
      add('strip', m.stripe, s * 901, y + 29, 673, 85, 4, 5)
      add('pipe', s > 0 ? m.copper : m.silica, 0, y + s * 12, 631, 13, 1720, 13, along)
    }
    for (let j = 0; j < 50; j++) {
      const x = (j - 24.5) * 32
      if (j % 3 === 0) add('strip', m.bright, x, y, 626, 6, 40, 46)
      assemble(fit(x, y + 18, 592), m, kits[j + (side > 0 ? 0 : 50)])
    }
  }
}
