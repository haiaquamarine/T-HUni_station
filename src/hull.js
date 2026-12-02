import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

// Positions and dimensions are in kilometers. Positive X points toward the stern.
// Each station gives X, half-beam at the armor belt, and height above and below it.
const stations = [
  [-12.49, .72, .38, .24], [-12.475, 1.01, .53, .335], [-12.422, 1.26, .68, .43],
  [-12.31, 1.45, .80, .51], [-12.09, 1.65, .94, .59], [-11.66, 1.92, 1.11, .70],
  [-10.85, 2.30, 1.36, .82], [-8.70, 3.08, 2.15, 1.15],
  [-6.40, 3.88, 2.95, 1.43], [-3.10, 4.95, 3.95, 1.69], [.50, 6.28, 4.47, 1.91],
  [3.20, 7.095, 4.47, 1.97], [4.95, 6.885, 4.39, 1.96], [7.70, 5.96, 3.67, 1.69],
  [9.50, 4.75, 2.88, 1.40], [11.40, 3.37, 1.78, .91],
  [12.16, 2.39, 1.07, .52], [12.49, 1.77, .61, .30],
]

const TAU = Math.PI * 2
const RIDGE = Math.PI / 2

// From the sidewall to the ridge, the section has straight armor faces with
// small rounded transitions at their joins. The belly has a much flatter keel.
const dorsalSection = [
  [0, 0, 1], [.14, .15, 1], [.30, .28, .963],
  [.92, .82, .46], [1.14, 1, .25], [RIDGE, 1, 0],
]
const ventralSection = [
  [0, 0, 1], [.20, .22, .997], [.53, .62, .868],
  [.92, .94, .60], [1.13, 1, .36], [RIDGE, 1, 0],
]

const axisX = new THREE.Vector3(1, 0, 0)
const axisY = new THREE.Vector3(0, 1, 0)

export function randomSequence(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

function sampleProfile(points, parameter, column, cornerRadius) {
  if (parameter <= points[0][0]) return points[0][column]
  const right = points.findIndex(([position]) => position >= parameter)
  if (right === -1) return points.at(-1)[column]
  const left = right - 1

  for (const corner of [left, right]) {
    if (corner === 0 || corner === points.length - 1) continue
    const before = points[corner - 1]
    const joint = points[corner]
    const after = points[corner + 1]
    const incoming = joint[0] - before[0]
    const outgoing = after[0] - joint[0]
    const radius = Math.min(cornerRadius, incoming * .48, outgoing * .48)
    const offset = parameter - joint[0]
    if (Math.abs(offset) >= radius) continue

    const entry = THREE.MathUtils.lerp(joint[column], before[column], radius / incoming)
    const exit = THREE.MathUtils.lerp(joint[column], after[column], radius / outgoing)
    const t = (offset + radius) / (2 * radius)
    return THREE.MathUtils.lerp(
      THREE.MathUtils.lerp(entry, joint[column], t),
      THREE.MathUtils.lerp(joint[column], exit, t), t,
    )
  }

  const start = points[left]
  const end = points[right]
  return THREE.MathUtils.lerp(start[column], end[column], (parameter - start[0]) / (end[0] - start[0]))
}

export function hullPoint(x, angle) {
  const cosine = Math.cos(angle)
  const sine = Math.sin(angle)
  const quarterAngle = Math.atan2(Math.abs(sine), Math.abs(cosine))
  const section = sine >= 0 ? dorsalSection : ventralSection
  const rise = sampleProfile(stations, x, sine >= 0 ? 2 : 3, .38)
  const beam = sampleProfile(stations, x, 1, .28)
  const y = Math.sign(sine) * rise * sampleProfile(section, quarterAngle, 1, .048)
  const z = Math.sign(cosine) * beam * sampleProfile(section, quarterAngle, 2, .048)
  return new THREE.Vector3(x, y, z)
}

export function hullFrame(x, angle) {
  const position = hullPoint(x, angle)
  const fore = hullPoint(x + .005, angle).sub(hullPoint(x - .005, angle)).normalize()
  const around = hullPoint(x, angle + .005).sub(hullPoint(x, angle - .005)).normalize()
  const normal = fore.clone().cross(around).normalize()
  const lateral = fore.clone().cross(normal).normalize()
  const quaternion = new THREE.Quaternion().setFromRotationMatrix(
    new THREE.Matrix4().makeBasis(fore, normal, lateral),
  )
  return { position, normal, quaternion }
}

function surfaceMesh(x0, x1, a0, a1, rows, columns, lift = 0, close = false) {
  const vertices = []
  const uv = []
  const indices = []
  for (let i = 0; i <= rows; i++) {
    // Concentrate samples at the rounded endcaps of the main hull.
    const t = i / rows
    const spread = close ? (1 - Math.cos(Math.PI * t)) * .5 : t
    const x = THREE.MathUtils.lerp(x0, x1, spread)
    for (let j = 0; j <= columns; j++) {
      const angle = THREE.MathUtils.lerp(a0, a1, j / columns)
      const point = hullPoint(x, angle)
      if (lift) point.addScaledVector(hullFrame(x, angle).normal, lift)
      vertices.push(point.x, point.y, point.z)
      uv.push((x + 12.5) / 25, angle / TAU)
      if (i < rows && j < columns) {
        const vertex = i * (columns + 1) + j
        indices.push(vertex, vertex + columns + 1, vertex + 1)
        indices.push(vertex + 1, vertex + columns + 1, vertex + columns + 2)
      }
    }
  }
  if (close) {
    // Keep planar UVs and normals on the bow and stern plates, separate
    // from the longitudinal unwrap of the hull.
    for (const [x, offset, aft] of [[x0, 0, false], [x1, rows * (columns + 1), true]]) {
      const center = vertices.length / 3
      const beam = hullPoint(x, 0).z
      const crown = hullPoint(x, RIDGE).y
      const keel = hullPoint(x, -RIDGE).y
      vertices.push(x, 0, 0)
      uv.push(.5, .48 + .07 * (-keel / (crown - keel)))
      for (let j = 0; j <= columns; j++) {
        const [, y, z] = vertices.slice(3 * (offset + j), 3 * (offset + j) + 3)
        vertices.push(x, y, z)
        uv.push(.5 + .13 * z / beam, .48 + .07 * (y - keel) / (crown - keel))
        if (j === columns) continue
        const rim = center + j + 1
        if (aft) indices.push(center, rim + 1, rim)
        else indices.push(center, rim, rim + 1)
      }
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3))
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  if (close) {
    const normals = geometry.attributes.normal
    for (let i = 0; i <= rows; i++) {
      const first = i * (columns + 1)
      const last = first + columns
      const normal = new THREE.Vector3().fromBufferAttribute(normals, first)
        .add(new THREE.Vector3().fromBufferAttribute(normals, last)).normalize()
      normals.setXYZ(first, normal.x, normal.y, normal.z)
      normals.setXYZ(last, normal.x, normal.y, normal.z)
    }
  }
  return geometry
}

function drawingSurface(width, height) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  return canvas.getContext('2d')
}

function surfaceTexture(context, color = false) {
  const texture = new THREE.CanvasTexture(context.canvas)
  texture.anisotropy = 8
  if (color) texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

function steelTone(value, tint = 0) {
  const tone = Math.round(value)
  return 'rgb(' + [tone + tint, tone, tone - tint].join(',') + ')'
}

function createArmorMaps() {
  const random = randomSequence(3910)
  const width = 4096
  const height = 2048
  const color = drawingSurface(width, height)
  const relief = drawingSurface(width, height)
  const roughness = drawingSurface(width / 2, height / 2)
  roughness.scale(.5, .5)
  color.fillStyle = '#343438'
  color.fillRect(0, 0, width, height)
  relief.fillStyle = '#262626'
  relief.fillRect(0, 0, width, height)
  roughness.fillStyle = '#dbdbdb'
  roughness.fillRect(0, 0, width, height)

  const rows = 46
  for (let row = 0; row < rows; row++) {
    const top = row * height / rows
    const rowHeight = height / rows
    let left = -124 * random()
    while (left < width) {
      const plateWidth = 43 + (random() ** .79) * 193
      const replaced = random() < .17
      const tone = (replaced ? 102 : 132) + 27 * (random() - .36)
      const tint = Math.floor(random() * 8) - 3
      const sheen = (replaced ? 168 : 114) + 66 * random()
      const x = left + 1.2
      const y = top + 1.2
      const w = plateWidth - 2.4
      const h = rowHeight - 2.4
      const wash = color.createLinearGradient(x, y, x + w * .7, y + h)
      wash.addColorStop(0, steelTone(tone + 13, tint))
      wash.addColorStop(.36, steelTone(tone + 3, tint))
      wash.addColorStop(.80, steelTone(tone - 10, tint))
      wash.addColorStop(1, steelTone(tone - 24, tint))
      color.fillStyle = wash
      color.fillRect(x, y, w, h)
      relief.fillStyle = '#a4a4a4'
      relief.fillRect(x, y, w, h)
      roughness.fillStyle = steelTone(sheen)
      roughness.fillRect(x, y, w, h)
      color.fillStyle = steelTone(tone + 27, tint)
      color.fillRect(x + 1, y + 1, w - 2, 1)
      color.fillStyle = '#23232966'
      color.fillRect(x + 1, y + h - 2, w - 2, 1.4)

      // Scuffed edges and brushing run mostly aft, with dark deposits in seams.
      for (let j = 0; j < 30; j++) {
        const inset = j % 3 === 0 ? 2 + 7 * random() : 2 + (h - 4) * random()
        const start = x + 2 + (w - 5) * random()
        const length = Math.min(x + w - start - 1, 1 + random() ** 2 * w * .45)
        const bright = j % 4 === 0
        color.fillStyle = bright ? '#cdcac285' : '#2424283c'
        color.fillRect(start, y + inset, length, .35 + random() * .70)
        if (bright) {
          roughness.fillStyle = '#74747480'
          roughness.fillRect(start, y + inset, length, .9)
        }
      }

      for (const side of [y + 3.8, y + h - 5]) {
        for (let bolt = x + 5; bolt < x + w - 3; bolt += 10 + 3 * random()) {
          color.fillStyle = '#2a2726ac'
          color.fillRect(bolt, side, 1.85, 1.65)
          color.fillStyle = '#d9d8c3ae'
          color.fillRect(bolt + .42, side + .30, .74, .63)
        }
      }

      if (random() < .30 && w > 61) {
        const outline = steelTone(tone - 32, tint)
        const repairX = x + 8 + random() * w * .39
        const repairW = w * (.22 + .24 * random())
        color.fillStyle = outline
        color.fillRect(repairX, y + 8, repairW, 12)
        relief.fillStyle = '#bcbcbc'
        relief.fillRect(repairX + 1, y + 9, repairW - 2, 10)
        color.fillStyle = steelTone(tone - 14, tint)
        color.fillRect(repairX + 1, y + 9, repairW - 2, 10)
        color.fillStyle = steelTone(tone + 21, tint)
        color.fillRect(repairX + 2, y + 9, repairW - 4, .85)
      }
      left += plateWidth
    }
  }

  return {
    map: surfaceTexture(color, true),
    bumpMap: surfaceTexture(relief),
    roughnessMap: surfaceTexture(roughness),
  }
}

function createEquipmentMaps() {
  const random = randomSequence(224)
  const size = 512
  const coating = drawingSurface(size, size)
  const abrasion = drawingSurface(size, size)
  const roughness = drawingSurface(size, size)
  coating.fillStyle = '#d4d4d2'
  coating.fillRect(0, 0, size, size)
  abrasion.fillStyle = '#939393'
  abrasion.fillRect(0, 0, size, size)
  roughness.fillStyle = '#a8a8a8'
  roughness.fillRect(0, 0, size, size)

  for (let tile = 0; tile < 8; tile++) {
    const y = tile * size / 8
    const wash = coating.createLinearGradient(0, y, size, y + size / 8)
    const tint = tile % 3 - 1
    wash.addColorStop(0, steelTone(223 - 27 * random(), tint))
    wash.addColorStop(.7, steelTone(208 - 17 * random(), tint))
    wash.addColorStop(1, steelTone(180 - 26 * random(), tint))
    coating.fillStyle = wash
    coating.fillRect(0, y + .9, size, size / 8 - 1.7)
    coating.fillStyle = '#656665bb'
    coating.fillRect(0, y, size, 1.3)
    coating.fillStyle = '#eeeecebb'
    coating.fillRect(0, y + 1.2, size, .9)
    abrasion.fillStyle = '#555'
    abrasion.fillRect(0, y, size, 1.3)
    roughness.fillStyle = steelTone(129 + 74 * random())
    roughness.fillRect(0, y, size, size / 8)
  }

  for (let i = 0; i < 520; i++) {
    const x = random() * size
    const y = random() * size
    const width = 2 + random() ** 2 * 66
    coating.fillStyle = i % 4 === 0 ? '#ffffff76' : '#37353840'
    coating.fillRect(x, y, width, .45 + random() * .9)
    if (i % 4 === 0) {
      roughness.fillStyle = '#76767680'
      roughness.fillRect(x, y, width, .84)
    }
  }

  return {
    map: surfaceTexture(coating, true),
    bumpMap: surfaceTexture(abrasion),
    roughnessMap: surfaceTexture(roughness),
  }
}

function materialPalette() {
  const finish = createEquipmentMaps()
  const metal = (name, color, metalness, roughness = .88) => new THREE.MeshStandardMaterial({
    ...finish, name, color, metalness, roughness, bumpScale: .008,
  })
  const light = (color) => new THREE.MeshBasicMaterial({ color })
  return {
    armor: metal('Armored steel', 0x9d9e9c, .86),
    casing: metal('Oxidized casings', 0x747570, .75, .97),
    bright: metal('Bare machined steel', 0xc0c2bf, .93, .72),
    gunmetal: metal('Dark structural steel', 0x515657, .81, .95),
    black: new THREE.MeshStandardMaterial({ color: 0x17191d, roughness: .88, metalness: .19, name: 'Bay interiors' }),
    glass: new THREE.MeshStandardMaterial({ color: 0x192a32, roughness: .24, metalness: .62, name: 'Tinted windows' }),
    rust: metal('Warm accent metal', 0x9f7556, .65, 1),
    white: light(0xd9e6eb), cyan: light(0x72c7df), warm: light(0xffb56e),
    red: light(0xf47464), hot: light(0xc0e9f3),
  }
}

function engineCowling() {
  // The last profiles turn inward to form a real exhaust recess.
  const profiles = [
    [-1.16, .62, .27], [-.80, .89, .39], [-.34, 1.067, .47],
    [.35, 1.10, .47], [.65, 1.06, .445], [.78, 1.014, .399],
    [.79, .975, .364], [.74, .920, .324], [.55, .873, .296], [.34, .846, .286],
  ]
  const segments = 40
  const position = []
  const uvs = []
  const indices = []
  for (const [row, [x, halfWidth, halfHeight]] of profiles.entries()) {
    for (let i = 0; i <= segments; i++) {
      const angle = i / segments * TAU
      const y = Math.sin(angle)
      const z = Math.cos(angle)
      position.push(x, Math.sign(y) * Math.abs(y) ** .52 * halfHeight,
        Math.sign(z) * Math.abs(z) ** .56 * halfWidth)
      uvs.push((x + 1.16) / 1.95, i / segments)
      if (row === profiles.length - 1 || i === segments) continue
      const index = row * (segments + 1) + i
      const next = index + segments + 1
      indices.push(index, next, index + 1, index + 1, next, next + 1)
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3))
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  const normals = geometry.attributes.normal
  const seam = new THREE.Vector3()
  for (let row = 0; row < profiles.length; row++) {
    const first = row * (segments + 1)
    const last = first + segments
    seam.fromBufferAttribute(normals, first).add(new THREE.Vector3().fromBufferAttribute(normals, last)).normalize()
    normals.setXYZ(first, seam.x, seam.y, seam.z)
    normals.setXYZ(last, seam.x, seam.y, seam.z)
  }
  return geometry
}

function fabrication() {
  const shapes = {
    box: new RoundedBoxGeometry(1, 1, 1, 2, .037),
    strip: new THREE.BoxGeometry(1, 1, 1),
    disc: new THREE.CylinderGeometry(.5, .5, 1, 18),
    collar: new THREE.CylinderGeometry(.43, .5, 1, 18),
    sphere: new THREE.SphereGeometry(.5, 16, 10),
    pipe: new THREE.CylinderGeometry(.5, .5, 1, 10),
    cowling: engineCowling(),
    nozzle: new THREE.CylinderGeometry(.5, .38, 1, 24, 1, true),
    ring: new THREE.TorusGeometry(.443, .057, 8, 24).rotateX(Math.PI / 2),
  }
  const stock = new Map()
  const assembler = new THREE.Object3D()
  return {
    part(frame, shape, material, x, y, z, sx, sy, sz, rotation = null) {
      const geometry = shapes[shape]
      const key = geometry.uuid + material.uuid
      if (!stock.has(key)) stock.set(key, { geometry, material, transforms: [] })
      assembler.position.set(x, y, z).applyQuaternion(frame.quaternion).add(frame.position)
      assembler.quaternion.copy(frame.quaternion)
      if (rotation) assembler.quaternion.multiply(rotation)
      assembler.scale.set(sx, sy, sz)
      assembler.updateMatrix()
      stock.get(key).transforms.push(assembler.matrix.clone())
    },
    addTo(group) {
      for (const { geometry, material, transforms } of stock.values()) {
        const mesh = new THREE.InstancedMesh(geometry, material, transforms.length)
        transforms.forEach((transform, index) => mesh.setMatrixAt(index, transform))
        mesh.instanceMatrix.needsUpdate = true
        mesh.computeBoundingSphere()
        group.add(mesh)
      }
    },
  }
}

function addTower(part, m, frame, size, height, variant) {
  const add = (shape, material, x, y, z, sx, sy, sz, rotation) =>
    part(frame, shape, material, x, y, z, sx * size, sy * height, sz * size, rotation)
  add('box', m.gunmetal, 0, -.03, 0, 1.36, .24, 1.11)
  add('collar', m.casing, 0, .15 * height, 0, 1.18, .33, .96)
  add('disc', m.gunmetal, 0, .37 * height, 0, .98, .13, .79)
  add('disc', m.glass, 0, .56 * height, 0, 1.08, .25, .88)
  add('collar', m.armor, 0, .79 * height, 0, 1.23, .24, .97)
  add(variant === 1 ? 'sphere' : 'collar', m.bright, 0, .92 * height, 0, .68, .24, .62)
  for (let j = 0; j < 24; j++) {
    const angle = j * TAU / 24
    const rotation = new THREE.Quaternion().setFromAxisAngle(axisY, -angle)
    add('strip', j % 5 === 0 ? m.white : m.warm, Math.cos(angle) * size * .545,
      .59 * height, Math.sin(angle) * size * .448, .017, .035, .049, rotation)
  }
  if (variant !== 2) {
    add('pipe', m.bright, 0, 1.17 * height, 0, .047, .55, .047)
    add('sphere', m.warm, 0, 1.45 * height, 0, .078, .075, .078)
  }
}

function addCommandBridge(part, m, frame) {
  // The bridge decks and aerials use the ship's vertical axis.
  frame.quaternion.identity()
  const footprint = .67
  const deckHeight = .72
  const add = (shape, material, x, y, z, sx, sy, sz, rotation) =>
    part(frame, shape, material, x * footprint, y * deckHeight, z * footprint,
      sx * footprint, sy * deckHeight, sz * footprint, rotation)

  add('box', m.gunmetal, 0, -.30, 0, 2.72, 1.20, 2.05)
  add('collar', m.casing, 0, .35, 0, 2.56, 1.12, 1.88)
  add('disc', m.gunmetal, -.03, .89, 0, 2.84, .31, 2.09)
  add('disc', m.glass, -.06, 1.17, 0, 2.73, .28, 1.99)
  add('collar', m.armor, -.06, 1.46, 0, 3.01, .37, 2.18)
  add('collar', m.casing, .04, 1.84, 0, 1.91, .46, 1.48)
  add('disc', m.glass, .02, 2.09, 0, 1.77, .16, 1.38)
  add('collar', m.bright, .02, 2.28, 0, 2.03, .24, 1.52)
  add('box', m.gunmetal, .16, 2.48, -.05, .56, .21, .47)

  for (const [deck, radiusX, radiusZ, centerX, windows] of [
    [1.17, 1.37, 1.005, -.06, 40], [2.09, .89, .70, .02, 25],
  ]) {
    for (let j = 0; j < windows; j++) {
      if (j % 11 === 0) continue
      const angle = j * TAU / windows
      const rotation = new THREE.Quaternion().setFromAxisAngle(axisY, -angle)
      add('strip', j % 5 === 1 ? m.white : m.warm, centerX + Math.cos(angle) * radiusX, deck,
        Math.sin(angle) * radiusZ, .027, .037, .079, rotation)
    }
  }

  const mastFoot = 2.50 * deckHeight
  const mastTip = 3.825
  part(frame, 'pipe', m.bright, .16 * footprint, (mastFoot + mastTip) / 2, -.05 * footprint,
    .029, mastTip - mastFoot, .029)
  part(frame, 'pipe', m.armor, .16 * footprint, mastFoot + .33, -.05 * footprint, .068, .67, .068)
  part(frame, 'sphere', m.warm, .16 * footprint, mastTip, -.05 * footprint, .071, .071, .071)
  add('pipe', m.armor, -.55, 2.62, -.35, .039, .61, .039)
  add('sphere', m.white, -.55, 2.93, -.35, .052, .052, .052)
  add('sphere', m.bright, -.57, 2.54, .31, .30, .27, .30)
}

function addFacility(part, m, frame, length, width, height, kind) {
  const add = (shape, mat, x, y, z, sx, sy, sz) => part(frame, shape, mat, x, y, z, sx, sy, sz)
  add('box', m.gunmetal, 0, -.045, 0, length * 1.2, height * .55, width * 1.34)
  add('box', m.casing, 0, height * .24, 0, length, height, width)
  for (let i = 0; i < 3; i++) {
    const x = (i - 1) * length * .29
    if (kind === 0) {
      add('box', m.armor, x, height * .89, 0, length * .26, height * .58, width * .71)
      add('strip', m.glass, x, height * 1.19, 0, length * .18, .035, width * .57)
    } else {
      add('disc', m.bright, x, height * .78, 0, length * .19, height * .43, width * .64)
      add('disc', m.black, x, height * 1.02, 0, length * .12, .025, width * .48)
    }
    for (const side of [-1, 1]) {
      add('strip', m.black, x, height * .42, side * width * .50, length * .24, .070, .027)
      add('strip', kind === 0 ? m.warm : m.white, x, height * .42, side * width * .52,
        length * .13, .028, .028)
    }
  }
}

function addHangar(part, m, frame, size) {
  const add = (shape, mat, x, y, z, sx, sy, sz) =>
    part(frame, shape, mat, x * size, y * size, z * size, sx * size, sy * size, sz * size)
  add('box', m.gunmetal, 0, .08, 0, 2.52, .48, 1.69)
  add('box', m.black, 0, .34, 0, 2.13, .07, 1.37)
  for (const side of [-1, 1]) {
    add('box', m.casing, side * 1.05, .41, 0, .27, .25, 1.63)
    add('box', m.bright, 0, .38, side * .74, 2.09, .20, .15)
    add('strip', m.rust, 0, .49, side * .752, 1.85, .028, .05)
    for (let i = 0; i < 10; i++) {
      add('strip', m.warm, (i - 4.5) * .185, .407, side * .62, .096, .02, .035)
    }
  }
  for (let i = 0; i < 8; i++) {
    add('strip', m.armor, -.30 + i * .165, .384, 0, .035, .025, 1.02)
  }
  add('strip', m.warm, -.74, .392, 0, .025, .023, .77)
}

function addServiceGallery(part, m, frame, length, height, width, bays) {
  const add = (shape, material, x, y, z, sx, sy, sz) =>
    part(frame, shape, material, x, y, z, sx, sy, sz)
  const spacing = length / bays
  const hasLargeDoors = bays < 6
  add('box', m.gunmetal, 0, .05, 0, length * 1.08, height * .85, width * 1.17)
  add('box', m.black, 0, height * .48, 0, length, height * .38, width)
  add('box', m.casing, 0, height * .75, -.05 * width, length * 1.02, height * .23, width * .93)
  add('strip', m.bright, 0, height * .84, width * .35, length * .98, height * .035, width * .35)
  add('box', m.casing, 0, height * .23, width * .24, length * 1.06, height * .16, width * .68)
  add('strip', m.rust, 0, height * .27, width * .577, length, height * .032, .013)

  for (let i = 0; i <= bays; i++) {
    const x = (i - bays / 2) * spacing
    add('box', m.armor, x, height * .49, width * .50, .049, height * .53, .16)
    add('strip', m.black, x, height * .57, width * .589, .012, height * .29, .012)
    if (i === bays) continue
    const center = x + spacing * .5
    add('box', m.glass, center, height * .48, width * .50, spacing * .73, height * .31, .045)
    if (hasLargeDoors) {
      add('box', m.black, center, height * .47, width * .531, spacing * .65, height * .27, .029)
      add('strip', m.warm, center, height * .59, width * .55, spacing * .54, .013, .015)
      add('strip', m.armor, center, height * .44, width * .551, spacing * .44, .010, .015)
    } else {
      for (let row = 0; row < 3; row++) {
        for (let column = 0; column < 5; column++) {
          const light = (row * 11 + column * 7 + i) % 13
          if (light < 3) continue
          add('strip', light < 7 ? m.warm : m.white, center + (column - 2) * spacing * .12,
            height * (.39 + row * .075), width * .536, spacing * .043, .009, .009)
        }
      }
    }
    add('box', m.gunmetal, center, height * .87, -.22 * width, spacing * .55, height * .15, width * .29)
    add('strip', m.bright, center, height * .949, -.22 * width, spacing * .36, height * .018, width * .10)
  }
}

function addUtilityBlocks(part, m, wrap, side) {
  const random = randomSequence(side > 0 ? 4945 : 7619)
  const groups = [
    [-8.68, .58, 3], [-7.48, .65, 4], [-6.38, .93, 4], [-5.42, 1.08, 5],
    [-4.29, .56, 5], [-2.53, .88, 6], [-1.07, .94, 5], [.38, .59, 5],
    [1.24, 1.12, 6], [3.94, .81, 6], [5.69, .55, 5], [7.02, .93, 4],
    [-5.08, -.54, 4], [-3.68, -.36, 5], [.54, -.78, 5], [3.44, -.59, 5], [6.63, -.51, 4],
  ]

  for (const [center, angle, count] of groups) {
    const offset = center + (side < 0 ? .11 : 0)
    for (let row = 0; row < 2; row++) {
      for (let column = 0; column < count; column++) {
        if (random() < .12) continue
        const x = offset + (column - (count - 1) / 2) * .244 + row * .068 + random() * .038
        const frame = wrap(x, angle + (row - .5) * .068)
        const length = .096 + random() * .099
        const width = .081 + random() * .092
        const height = .034 + random() * .064
        const kind = (column + row) % 3

        part(frame, 'box', m.gunmetal, 0, .010, 0, length * 1.18, .051, width * 1.24)
        part(frame, 'box', kind === 1 ? m.armor : m.casing, 0, height * .57, 0, length, height, width)
        if (kind === 2) {
          part(frame, 'disc', m.bright, -.14 * length, height * 1.10, 0, length * .57, .041, width * .72)
          part(frame, 'disc', m.gunmetal, -.14 * length, height * 1.32, 0, length * .40, .012, width * .48)
        } else {
          part(frame, 'strip', m.armor, .07 * length, height * 1.10, 0, length * .73, .019, width * .77)
          for (let light = 0; light < 3; light++) {
            part(frame, 'strip', kind === 1 ? m.white : m.warm, (light - 1) * length * .20,
              height * .76, width * .525, length * .073, .011, .009)
          }
        }
      }
    }
  }
}

function addEngineCluster(part, m, mount, size, side) {
  const aft = new THREE.Vector3(1, .025, side * .16).normalize()
  const lateral = aft.clone().cross(axisY).normalize()
  const vertical = lateral.clone().cross(aft)
  const position = mount.position.clone().addScaledVector(mount.normal, .075 * size)
  const quaternion = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(aft, vertical, lateral))
  const frame = { position, quaternion }
  const aim = new THREE.Quaternion().setFromUnitVectors(axisY, axisX)
  const add = (shape, material, x, y, z, dx, dy, dz, rotation) =>
    part(frame, shape, material, x * size, y * size, z * size, dx * size, dy * size, dz * size, rotation)

  add('cowling', m.casing, 0, 0, 0, 1, 1, 1)
  add('box', m.black, .335, 0, 0, .14, .560, 1.68)
  for (const z of [-.55, 0, .55]) {
    add('nozzle', m.gunmetal, .53, 0, z, .455, .31, .455, aim)
    add('ring', m.armor, .664, 0, z, .457, .56, .457, aim)
    add('disc', m.black, .612, 0, z, .38, .068, .38, aim)
    add('ring', m.cyan, .665, 0, z, .302, .38, .302, aim)
    add('disc', m.hot, .648, 0, z, .143, .033, .143, aim)
  }
  for (const z of [-.82, .82]) {
    add('strip', m.armor, .52, .305, z, .23, .037, .10)
    add('strip', m.warm, .727, -.242, z, .014, .036, .055)
  }
}

function addPipeRoutes(group, part, m) {
  const pipes = [[], []]
  for (const side of [1, -1]) {
    const routes = [[-8.6, -5.8, .41], [-4.6, -.20, .87], [.85, 4.55, .42], [3.5, 7.1, -.26], [-3.25, 1.4, -.60]]
    const mirror = (angle) => side === 1 ? angle : Math.PI - angle
    for (const [start, end, angle] of routes) {
      for (let pipe = 0; pipe < 3; pipe++) {
        const around = mirror(angle + pipe * .013)
        const points = Array.from({ length: 15 }, (_, index) => {
          const x = THREE.MathUtils.lerp(start, end, index / 14)
          const frame = hullFrame(x, around)
          return frame.position.addScaledVector(frame.normal, .082 + .014 * pipe)
        })
        const path = new THREE.CatmullRomCurve3(points)
        const tube = new THREE.TubeGeometry(path, 32, .019 + .004 * pipe, 7, false)
        pipes[pipe === 1 ? 1 : 0].push(tube)
      }
      for (let x = start + .19; x < end; x += .39) {
        const frame = hullFrame(x, mirror(angle + .013))
        part(frame, 'box', m.gunmetal, 0, .042, 0, .106, .126, .238)
        part(frame, 'strip', m.armor, 0, .12, 0, .035, .032, .243)
      }
    }
  }
  for (const [index, material] of [m.bright, m.casing].entries()) {
    group.add(new THREE.Mesh(mergeGeometries(pipes[index]), material))
    pipes[index].forEach((geometry) => geometry.dispose())
  }
}

export function createStation() {
  const station = new THREE.Group()
  station.name = 'T-HUni Station'
  const m = materialPalette()
  const maps = createArmorMaps()
  const skin = new THREE.MeshStandardMaterial({
    ...maps, name: 'Hull plate steel', color: 0xe3e2de,
    bumpScale: .014, roughness: .96, metalness: .79,
  })
  const hull = new THREE.Mesh(surfaceMesh(-12.49, 12.49, 0, TAU, 184, 160, 0, true), skin)
  station.add(hull)

  const armorLayers = [m.armor, m.casing, m.gunmetal]
  const beltSections = armorLayers.map(() => [])
  for (const side of [1, -1]) {
    const band = (start, end) => side > 0 ? [start, end] : [Math.PI - end, Math.PI - start]
    const [beltStart, beltEnd] = band(-.14, .125)
    beltSections[2].push(surfaceMesh(-12.23, 12.23, beltStart, beltEnd, 156, 12, .035))
    const [rimStart, rimEnd] = band(.084, .111)
    beltSections[0].push(surfaceMesh(-12.21, 12.21, rimStart, rimEnd, 156, 3, .069))
    for (let i = 0; i < 46; i++) {
      const left = -11.65 + i * .514
      const width = i % 7 === 0 ? .028 : .015
      for (const [offset, span, layer, lift] of [
        [-.20, .051, 2, .057], [-.126, .035, 1, .076], [-.054, .043, 1, .058],
        [.019, .038, 0, .054], [.138, .061, 1, .034],
      ]) {
        const [angleStart, angleEnd] = band(offset, offset + span)
        beltSections[layer].push(surfaceMesh(left + width, left + .503, angleStart, angleEnd, 2, 2, lift))
      }
    }
  }

  beltSections.forEach((sections, index) => {
    station.add(new THREE.Mesh(mergeGeometries(sections), armorLayers[index]))
    sections.forEach((geometry) => geometry.dispose())
  })
  const plateGeometry = []
  const random = randomSequence(150719)
  for (let row = 0; row < 24; row++) {
    const angle = (row + .31) / 24 * TAU
    for (let i = 0; i < 31; i++) {
      if (random() > .29) continue
      const left = -11.9 + (i + random() * .3) * .75
      const angular = .055 + random() * .087
      plateGeometry.push(surfaceMesh(left, left + .24 + random() * .46, angle, angle + angular, 2, 2, .036))
    }
  }

  const fabric = fabrication()
  const part = fabric.part
  for (const side of [1, -1]) {
    const mirror = (angle) => side > 0 ? angle : Math.PI - angle
    const wrap = (x, angle) => hullFrame(x, mirror(angle))

    // Two lines of infrastructure climb from the observation decks to the broad aft shoulders.
    for (const [x, a, size, height, kind] of [
      [-9.62, .76, .70, .37, 1], [-8.02, .77, .85, .46, 2],
      [-7.03, 1.20, 1.09, .75, 0], [-6.60, .47, 1.15, .67, 0],
      [-4.91, .92, 1.44, .78, 1], [-4.16, .40, .93, .58, 2],
      [-2.94, 1.36, 1.23, .76, 0], [-1.63, .65, 1.55, .72, 0],
      [.16, 1.10, 1.36, .72, 1], [1.66, .45, .94, .51, 2],
      [2.98, 1.34, 1.51, .85, 1], [4.45, .61, 1.32, .68, 0],
      [5.96, 1.03, 1.38, .80, 2], [7.73, 1.22, 1.08, .53, 1],
      [8.99, .91, .77, .39, 2], [-2.75, -.39, .96, .49, 2],
      [1.85, -.78, 1.46, .70, 0], [4.81, -.88, 1.24, .57, 2],
    ]) addTower(part, m, wrap(x + (side < 0 ? .36 : 0), a), size * .58, height * .53, kind)

    for (const [x, a, length, width, height, kind] of [
      [-9.07, .32, 1.05, .47, .24, 0], [-7.22, .93, 1.32, .74, .31, 0],
      [-5.56, .33, 1.31, .76, .39, 1], [-3.75, 1.04, 1.18, .73, .32, 0],
      [-2.94, .28, 1.70, .80, .41, 0], [-.75, 1.28, 1.77, .93, .41, 1],
      [.23, .42, 1.38, .62, .34, 0], [1.85, .82, 2.18, 1.15, .51, 0],
      [3.49, .30, 1.80, .63, .34, 0], [4.36, 1.09, 1.88, 1.13, .53, 1],
      [6.26, .72, 1.46, .74, .39, 0], [7.56, .47, 1.47, .68, .43, 1],
      [8.72, .68, 1.41, .89, .32, 1], [-4.79, -.43, 1.7, .7, .35, 1],
      [-.87, -.86, 1.42, 1.13, .53, 0], [.28, -.48, 1.72, .77, .36, 1],
      [3.80, -.66, 1.81, .88, .48, 0], [6.56, -.96, 1.60, .76, .43, 1],
    ]) addFacility(part, m, wrap(x + (side < 0 ? .21 : 0), a), length * .61, width * .62, height * .56, kind)

    // Terraces give the flank a continuous set of decks and cargo levels.
    for (const [x, a, length, height, width, bays] of [
      [-8.85, .18, 1.92, .26, .44, 6], [-6.30, -.22, 2.47, .31, .55, 8],
      [-3.55, .12, 2.68, .30, .59, 8], [-.28, .18, 2.73, .37, .63, 9],
      [2.53, .22, 2.37, .35, .65, 8], [5.37, .19, 2.15, .31, .57, 4],
      [7.61, -.18, 1.57, .29, .46, 4], [2.65, -.38, 2.91, .42, .75, 5],
      [-1.46, -.53, 1.98, .25, .55, 6], [5.60, -.62, 2.29, .37, .66, 5],
    ]) addServiceGallery(part, m, wrap(x, a), length * .75, height * .58, width * .65, bays)

    addUtilityBlocks(part, m, wrap, side)

    for (const [x, a, size] of [[4.65, -.08, .76], [6.72, .27, .76], [8.02, -.34, .66], [9.11, .21, .54], [-1.32, -.10, .62]]) {
      addHangar(part, m, wrap(x, a), size)
    }

    for (const [x, angle, size] of [
      [8.88, .88, .86], [9.78, .17, 1.02], [10.24, -.52, .88], [10.86, 1.03, .72],
    ]) {
      addEngineCluster(part, m, wrap(x, angle), size, side)
    }

    for (let row = 0; row < 12; row++) {
      const angle = -.92 + row * .195
      for (let j = 0; j < 85; j++) {
        const x = -11.20 + j * .263 + random() * .06
        if (random() > (row > 3 && row < 7 ? .69 : .37)) continue
        const frame = wrap(x, angle + random() * .022)
        part(frame, 'strip', m.black, 0, .030, 0, .154, .029, .025)
        for (let k = 0; k < 3; k++) {
          if (random() < .16) continue
          part(frame, 'strip', random() < .80 ? m.warm : m.white, .051 * (k - 1), .046, 0,
            .015 + random() * .017, .011, .009 + random() * .006)
        }
      }
    }

    for (let j = 0; j < 54; j++) {
      const x = -10.5 + 21 * random()
      const frame = wrap(x, -.94 + 2.35 * random())
      const width = .12 + random() * .32
      part(frame, 'box', m.gunmetal, 0, .025, 0, width * 1.55, .13, width)
      part(frame, 'box', m.bright, 0, .12, 0, width, .12, width * .69)
      if (j % 3 === 0) {
        part(frame, 'pipe', m.armor, 0, .25, 0, .035, .28, .035)
        part(frame, 'sphere', j % 2 ? m.red : m.cyan, 0, .40, 0, .048, .048, .048)
      }
    }
  }

  // The dorsal bridge spans the ridge and makes the bow recognizable in profile.
  addTower(part, m, hullFrame(-7.55, RIDGE), .92, .61, 0)
  addFacility(part, m, hullFrame(-5.95, RIDGE), 1.26, .69, .37, 0)
  addCommandBridge(part, m, hullFrame(-4.12, RIDGE))
  addTower(part, m, hullFrame(1.85, RIDGE), .94, .42, 1)
  addFacility(part, m, hullFrame(4.35, -Math.PI / 2), 1.38, .87, .28, 1)
  addPipeRoutes(station, part, m)
  fabric.addTo(station)
  const panels = mergeGeometries(plateGeometry)
  plateGeometry.forEach((geometry) => geometry.dispose())
  const plateMaterial = skin.clone()
  plateMaterial.name = 'Replacement hull plates'
  plateMaterial.color.setHex(0xb8b7b0)
  station.add(new THREE.Mesh(panels, plateMaterial))
  return station
}
