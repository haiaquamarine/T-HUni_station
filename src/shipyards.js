import { crown } from './architecture/districts.js'
import * as THREE from 'three'

const TAU = Math.PI * 2
const up = new THREE.Vector3(0, 1, 0)
const yaw = angle => new THREE.Quaternion().setFromAxisAngle(up, angle)

// Local Y is the deck normal. Dimensions are in km, including light strips
// which stand in for banks of windows, rather than individual panes.
function fitter(part, frame, scale = 1) {
  return (shape, material, x, y, z, w, h, d, turn) =>
    part(frame, shape, material, x * scale, y * scale, z * scale, w * scale, h * scale, d * scale, turn)
}

function spire(add, m, x, y, z, height) {
  for (const [base, length, diameter] of [[0, .23, .115], [.2, .37, .054], [.53, .47, .019]]) {
    add('pipe', m.armor, x, y + height * (base + length / 2), z, diameter, height * length, diameter)
  }
  for (const f of [.18, .38, .58, .82]) {
    add('disc', m.brass, x, y + height * f, z, .13 * (1.25 - f), .02, .13 * (1.25 - f))
  }
  add('sphere', m.warm, x, y + height, z, .036, .036, .036)
}

export function habitat(part, m, frame, radius, type, random, halo, plan) {
  const base = fitter(part, frame, radius)
  const add = (shape, mat, x, y, z, w, h, d, q) =>
    base(shape, mat, x, y * plan.height, z, w, h * plan.height, d, q)
  crown(part, m, frame, radius, plan)
  const bridge = type === 'bridge'
  const polar = (shape, mat, angle, r, y, w, h, d) =>
    add(shape, mat, Math.cos(angle) * r, y, Math.sin(angle) * r, w, h, d, yaw(-angle))
  // Pressure drum, dark reveal, two observation decks, overhanging shield.
  for (const [shape, mat, y, diameter, h] of [
    ['collar', m.gunmetal, -.304, 2.39, .779],
    ['disc', m.casing, -.116, 2.263, .079],
    ['disc', m.black, -.053, 2.204, .046],
    ['disc', m.armor, -.012, 2.217, .033],
    ['disc', m.casing, .108, 2.12, .08],
    ['disc', m.black, .188, 1.85, .095],
    ['collar', m.casing, .248, 1.99, .054],
    ['disc', m.glass, .326, 1.76, .118],
    ['disc', m.gunmetal, .402, 1.93, .042],
    ['disc', m.brass, .426, 1.99, .011],
    ['collar', m.armor, .457, 2.02, .059],
    ['cap', m.armor, .484, 1.78, bridge ? .31 : .65],
  ]) if (shape !== 'cap' || bridge) add(shape, mat, 0, y, 0, diameter, h, diameter)
  for (let i = 0; i < 96; i++) {
    const a = i * TAU / 96
    if (i % 4 === 0) {
      polar('strip', m.casing, a, 1.106, -.144, .125, .437, .063)
    } else if (random() < .58) {
      polar('strip', m.dim, a, 1.11, -.055, .026, .018, .036)
    }
    if (i % 4 === 0) {
      polar('strip', m.casing, a, .91, .286, .09, .248, .034)
      polar('strip', m.armor, a, 1.054, .117, .127, .096, .066)
    } else {
      for (const [r, y] of [[.93, .195], [.882, .32], [.882, .361]]) {
        if (random() < .38) continue
        const lit = random()
        polar('strip', lit < .12 ? m.white : lit < .45 ? m.dim : m.warm, a, r, y, .017, .018, .025 + .023 * random())
      }
    }
    if (bridge && i % 6 === 0) {
      // Reinforcing meridians on the shield.
      for (let j = 0; j < 7; j++) {
        const phi = (j + .5) * .185
        const height = bridge ? .156 : .325
        const slope = -Math.atan2(height * Math.cos(phi), .89 * Math.sin(phi))
        const rot = yaw(-a).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), slope))
        const r = .892 * Math.cos(phi)
        add('strip', m.casing, r * Math.cos(a), .488 + height * Math.sin(phi), r * Math.sin(a),
          .19 * Math.hypot(.89 * Math.sin(phi), height * Math.cos(phi)), .012, .013, rot)
      }
    }
  }
  if (bridge) {
    add('collar', m.casing, 0, .661, 0, 1.26, .15, 1.26)
    add('disc', m.black, 0, .79, 0, 1.05, .122, 1.05)
    add('collar', m.armor, 0, .89, 0, 1.23, .102, 1.23)
    add('disc', m.casing, 0, .974, 0, .82, .099, .82)
    for (let i = 0; i < 48; i++) {
      polar('strip', i % 3 ? m.warm : m.dim, i * TAU / 48, .53, .798, .014, .017, .041)
    }
    spire(add, m, .19, .98, -.07, 1.04)
    spire(add, m, -.27, .98, -.09, .47)
    halo(frame, .19 * radius, 2.02 * radius, -.07 * radius, .51, 0xffac69, .8)
    for (let i = 0; i < 11; i++) {
      polar('pipe', m.bright, i * TAU / 11, .35, 1.065, .017, .14 + random() * .26, .017)
    }
  } else if (['sensor', 'petal'].includes(plan.roof)) {
    add('disc', m.casing, 0, .81, 0, .35, .04, .35)
    add('collar', m.bright, 0, .837, 0, .22, .031, .22)
    if (type === 'relay') spire(add, m, 0, .85, 0, .61)
    if (type === 'radar') add('sphere', m.bright, 0, 1.05, 0, .46, .46, .46)
  }
}

export function radiator(part, m, frame, length, width, count, random) {
  const add = fitter(part, frame)
  const pitch = length / count
  add('box', m.gunmetal, 0, -.05, 0, length + .18, .29, width + .16)
  add('strip', m.black, 0, .12, 0, length + .08, .107, width)
  for (const s of [-1, 1]) {
    add('strip', m.brass, 0, .154, s * width * .51, length, .021, .018)
    add('strip', m.casing, 0, .186, s * width * .44, length, .046, .065)
  }
  for (let i = 0; i < count; i++) {
    const x = (i + .5) * pitch - length / 2
    add('box', i % 4 ? m.casing : m.armor, x, .206, 0, pitch * .94, .164, width * .83)
    for (const side of [-1, 1]) {
      add('strip', m.gunmetal, x, .292, side * width * .195, pitch * .74, .012, width * .33)
      for (let k = -3; k <= 3; k++) {
        add('strip', m.casing, x + k * pitch * .095, .305, side * width * .195, pitch * .03, .015, width * .32)
      }
      for (let k = -1; k <= 1; k++) {
        if (random() > .35) add('strip', k === 1 ? m.warm : m.dim, x + k * .053, .122, side * width * .504, .022, .016, .01)
      }
    }
    add('strip', m.armor, x, .297, 0, pitch * .86, .025, .022)
  }
}

// Opening faces local +Z. The landing apron extends beyond the armored lip.
// The doors at the back remain sealed while the outer bay is in vacuum.
export function dock(part, m, frame, size, halo) {
  const add = fitter(part, frame, size)
  add('box', m.gunmetal, 0, 0, -.16, 2.85, 1.16, .53)
  add('strip', m.black, 0, 0, .106, 2.39, .84, .028)
  add('box', m.gunmetal, 0, -.455, .358, 2.64, .132, .79)
  add('box', m.casing, 0, .454, .157, 2.77, .16, .574)
  add('strip', m.rust, 0, .379, .426, 2.37, .034, .045)
  add('strip', m.armor, 0, .496, .449, 2.65, .023, .02)
  add('box', m.casing, 0, -.391, .611, 2.00, .105, .94)
  add('strip', m.apron, 0, -.336, .6, 1.86, .008, .935)
  // Recessed lanes, stowed freight and guide rails leave the central approach clear.
  for (let i = 0; i < 24; i++) {
    add('strip', m.gunmetal, 0, -.331, .17 + i * .038, 1.56, .001, .0018)
  }
  for (let i = 0; i < 16; i++) {
    add('strip', m.brass, 0, -.329, .205 + i * .052, .009, .002, .031)
  }
  for (const s of [-1, 1]) {
    for (const lane of [.313, .57, .595]) {
      add('strip', m.gunmetal, s * lane, -.33, .613, .012, .002, .862)
      add('strip', m.brass, s * (lane + .007), -.329, .613, .004, .002, .862)
    }
    for (let i = 0; i < 18; i++) {
      add('strip', i % 3 ? m.rust : m.warm, s * .321, -.327, .198 + i * .049, .009, .004, .018)
      add('strip', m.casing, s * .68, -.324, .19 + i * .048, .114, .015, .038)
      if (i < 9 && i !== 3) {
        for (let j = 0; j < (i % 3) + 1; j++) {
          add('strip', j % 2 ? m.rust : m.gunmetal, s * .68, -.3 + j * .034, .19 + i * .048, .081, .032, .036)
          add('strip', m.armor, s * .68, -.3 + j * .034, .209 + i * .048, .058, .019, .003)
        }
      }
    }
    for (let i = 0; i < 9; i++) {
      add('strip', m.gunmetal, s * (.06 + i * .082), .288, .15, .062, .048, .029)
      add('strip', m.dim, s * (.06 + i * .082), .29, .166, .042, .008, .005)
      add('strip', m.casing, s * (.065 + i * .079), -.024, .142, .004, .525, .004)
    }
    add('box', m.gunmetal, s * 1.235, 0, .163, .349, 1.042, .548)
    add('strip', m.armor, s * 1.337, 0, .439, .105, 1.005, .056)
    add('strip', m.brass, s * 1.09, 0, .434, .038, .915, .035)
    add('strip', m.rust, s * .77, -.328, .626, .021, .011, .875)
    add('strip', m.door, s * .392, -.023, .128, .774, .623, .022)
    for (let i = 0; i < 7; i++) {
      add('strip', m.gunmetal, s * .427, -.28 + .087 * i, .145, .83, .012, .032)
      add('strip', m.warm, s * .902, -.32, .245 + .131 * i, .029, .018, .049)
      add('strip', m.casing, s * .98, -.401, .25 + i * .127, .09, .19, .095)
      add('strip', m.armor, s * 1.227, -.395 + i * .129, .447, .111, .078, .04)
    }
    for (let i = 0; i < 4; i++) {
      add('strip', m.casing, s * (.84 + i * .056), 0, .198, .033, .76, .128)
      add('strip', m.warm, s * (.18 + i * .213), .351, .312, .117, .024, .073)
    }
    halo(frame, s * .494 * size, .296 * size, .38 * size, .94 * size, 0xff993b, .54)
  }
  for (let i = -4; i <= 4; i++) {
    add('strip', m.armor, i * .207, -.39, 1.084, .16, .048, .022)
  }
  halo(frame, 0, -.25 * size, .61 * size, 1.74 * size, 0xff9341, .45)
}

// Shallow, armored cargo wells on the upper and lower surfaces.
export function cargoWell(part, m, frame, size, halo) {
  const add = fitter(part, frame, size)
  add('box', m.gunmetal, 0, -.076, 0, 2.83, .244, 1.58)
  add('strip', m.black, 0, .055, 0, 2.38, .026, 1.35)
  add('strip', m.door, 0, .074, 0, 1.94, .015, .932)
  for (let i = -5; i <= 5; i++) {
    add('strip', m.gunmetal, .17 * i, .086, 0, .015, .012, .91)
  }
  for (const s of [-1, 1]) {
    add('box', m.casing, 1.23 * s, .14, 0, .33, .28, 1.52)
    add('strip', m.brass, 1.109 * s, .283, 0, .029, .013, 1.35)
    add('strip', m.gunmetal, 0, .155, .664 * s, 2.288, .29, .183)
    add('strip', m.armor, 0, .304, .67 * s, 2.30, .025, .14)
    add('strip', m.rust, 0, .098, .418 * s, 1.925, .021, .042)
    for (let i = -4; i <= 4; i++) {
      add('strip', m.casing, i * .235, .19, .578 * s, .071, .25, .108)
      add('strip', m.warm, i * .235 + .115, .15, .571 * s, .08, .032, .034)
      add('strip', m.armor, s * 1.264, .285, i * .154, .178, .028, .134)
    }
    halo(frame, 0, .156 * size, s * .413 * size, 1.43 * size, 0xff973f, .49)
  }
}
