import { Quaternion, Vector3 } from 'three'

// Code, district, roof type, height ratio, and relative crown radius.
export const families = [
  ['BRG', 'CMD', 'bridge', 1, 1], ['OPS', 'CMD', 'terrace', .84, .88],
  ['RES', 'HAB', 'terrace', .68, 1], ['LAB', 'SCI', 'sensor', .86, .78],
  ['AGR', 'HAB', 'petal', .61, .93], ['MED', 'SCI', 'lock', .74, .89],
  ['GEN', 'PWR', 'sink', .59, .94], ['COM', 'CMD', 'relay', .92, .72],
  ['FAB', 'IND', 'yard', .57, .83], ['FRT', 'FRT', 'lock', .55, 1],
  ['OBS', 'SCI', 'scope', .82, .79], ['THR', 'IND', 'sink', .7, .73],
]
export const blueprints = families.flatMap(([code, district, roof, height, radius]) =>
  [0, 1, 2].map(variant => ({
    id: code + '-' + (variant + 1), code, district, roof, variant,
    height: height * [1, .88, .94][variant], radius: radius * [1, .89, .95][variant],
    doors: 2 + variant, clearance: 1.3, port: [0, .065, 1.1],
  })))

const Y = new Vector3(0, 1, 0)
const Z = new Vector3(0, 0, 1)
export function crown(part, m, frame, scale, plan) {
  const { roof, variant, radius, height } = plan
  const yaw = a => new Quaternion().setFromAxisAngle(Y, a)
  const add = (shape, mat, x, y, z, w, h, d, rotation) =>
    part(frame, shape, mat, x * scale, y * height * scale, z * scale,
      w * scale, h * height * scale, d * scale, rotation)
  // Portal galleries run from the pressure drum to the armored foundations.
  for (let i = 0; i < plan.doors; i++) {
    const angle = (i / plan.doors + variant * .06) * 2 * Math.PI
    const c = Math.cos(angle), s = Math.sin(angle)
    add('chamfer', m.gunmetal, c * 1.09, -.09, s * 1.09, .59, .39, .34, yaw(-angle))
    add('strip', m.armor, c * 1.115, .11, s * 1.115, .41, .034, .24, yaw(-angle))
    add('strip', m.warm, c * 1.32, .105, s * 1.32, .023, .026, .10, yaw(-angle))
  }
  if (roof === 'bridge') return
  if (roof === 'terrace' || roof === 'lock') {
    const n = variant + 2
    for (let j = 0; j < n; j++) {
      const width = radius * (1.57 - j * .245)
      add('disc', m.glass, 0, .53 + j * .109, 0, width, .12, width)
      add('collar', m.casing, 0, .588 + j * .109, 0, width + .099, .062, width + .099)
      for (let k = 0; k < 36; k++) {
        if ((k + j) % 4 === 1) continue
        const a = k * Math.PI / 18
        add('strip', k % 4 ? m.dim : m.warm, Math.cos(a) * width * .502,
          .531 + j * .109, Math.sin(a) * width * .502, .016, .029, .044, yaw(-a))
      }
    }
    if (roof === 'lock') add('ring', m.brass, 0, .622 + (n - 1) * .109, 0, .51, .55, .51)
    return
  }
  if (roof === 'sink' || roof === 'yard') {
    add('chamfer', m.gunmetal, 0, .575, 0, 1.28, .23, 1.12)
    for (let i = -3 - variant; i <= 3 + variant; i++) {
      add('strip', roof === 'sink' ? m.rust : m.armor, i * .103, .708, 0, .058, .103, .916)
    }
    for (const sign of [-1, 1]) add('strip', m.bright, 0, .803, .34 * sign, 1.21, .045, .062)
    return
  }
  add('cap', roof === 'petal' ? m.glass : m.casing, 0, .49, 0, 1.74, .62, 1.74)
  if (roof === 'scope' || roof === 'relay') {
    const tilt = new Quaternion().setFromAxisAngle(Z, .6 + .2 * variant)
    add('pipe', m.armor, 0, .886, 0, .15, .32, .15)
    add('collar', m.bright, 0, 1.05, 0, .39, .11, .39, tilt)
    add('disc', m.glass, -.048, 1.09, 0, .315, .028, .315, tilt)
  }
  for (let i = 0; i < 6 + variant * 3; i++) {
    const a = 2 * Math.PI * i / (6 + variant * 3)
    const length = roof === 'sensor' ? .25 + .12 * (i % 2) : .061
    add('strip', m.armor, .47 * Math.cos(a), .729 + length * .25, .47 * Math.sin(a),
      roof === 'petal' ? .58 : .06, length, .042, yaw(-a))
  }
}
