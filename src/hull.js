import { engineCant, nozzleOffsets } from './propulsion.js'
import { habitat, radiator, dock, cargoWell } from './shipyards.js'
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

// Positions and dimensions are in kilometers. Positive X points toward the stern.
// Each station gives X, half-beam at the armor belt, and height above and below it.
const stations = [
  [-12.49, .27, .12, .11], [-12.42, .55, .21, .19],
  [-12.15, .98, .36, .32], [-11.40, 1.64, .61, .53],
  [-9.50, 2.84, 1.13, .99], [-7, 4.00, 1.92, 1.41],
  [-4.5, 5.06, 2.64, 1.70], [-1, 6.18, 3.12, 1.89],
  [2.75, 7.02, 3.24, 1.98], [4.7, 7.32, 3.17, 1.97],
  [5.95, 7.24, 3.04, 1.87], [7.62, 6.56, 2.76, 1.69],
  [9.45, 5.17, 2.22, 1.43], [11.18, 3.38, 1.52, 1.10],
  [12.1, 2.01, .93, .78], [12.44, .94, .51, .48], [12.49, .58, .34, .33],
]

const TAU = Math.PI * 2
const RIDGE = Math.PI / 2

// A narrow equatorial trench separates the armored shoulders from the keel.
const dorsalSection = [
  [0, 0, .989], [.039, .052, .992], [.063, .072, 1], [.15, .178, .989],
  [.38, .438, .86], [.64, .693, .666], [.96, .891, .42],
  [1.24, .986, .207], [RIDGE, 1, 0],
]
const ventralSection = [
  [0, 0, .989], [.06, .083, .992], [.096, .112, 1], [.31, .407, .961],
  [.58, .724, .775], [.95, .934, .516], [1.27, .99, .256], [RIDGE, 1, 0],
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
  const rise = sampleProfile(stations, x, sine >= 0 ? 2 : 3, .91)
  const beam = .945 * sampleProfile(stations, x, 1, .88)
  const y = Math.sign(sine) * rise * sampleProfile(section, quarterAngle, 1, .048)
  const z = Math.sign(cosine) * beam * sampleProfile(section, quarterAngle, 2, .09)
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
  texture.anisotropy = 4
  texture.wrapT = THREE.RepeatWrapping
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

  const rows = 94
  for (let row = 0; row < rows; row++) {
    const top = row * height / rows
    const rowHeight = height / rows
    let left = -124 * random()
    while (left < width) {
      const plateWidth = 21 + (random() ** .79) * 98
      const replaced = random() < .17
      const tone = (replaced ? 105 : 119) + 19 * (random() - .36)
      const tint = Math.floor(random() * 8) - 3
      const sheen = (replaced ? 173 : 152) + 43 * random()
      const x = left + 0.55
      const y = top + .55
      const w = plateWidth - 1.1
      const h = rowHeight - 1.1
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
      color.fillRect(x + 1, y + 1, w - 2, .65)
      color.fillStyle = '#23232966'
      color.fillRect(x + 1, y + h - 2, w - 2, 1.4)

      // Scuffed edges and brushing run mostly aft, with dark deposits in seams.
      for (let j = 0; j < 12; j++) {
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
      // Recessed access panels, radiator fins and painted inspection tabs.
      if (random() < .24) {
        const start = x + w * .52
        color.fillStyle = '#292932'
        color.fillRect(start, y + 4, w * .36, 7)
        relief.fillStyle = '#555'
        relief.fillRect(start, y + 4, w * .36, 7)
        color.fillStyle = steelTone(tone - 18)
        for (let i = 1; i < w * .36; i += 2) color.fillRect(start + i, y + 4, .9, 6)
      }
      if (random() < .1) {
        color.fillStyle = '#cea577'
        color.fillRect(x + 3, y + 2, w * .3, 1.5)
      }
      left += plateWidth
    }
  }

  // Fine grain breaks up specular highlights without a repeating image tile.
  const grain = color.getImageData(0, 0, width, height)
  for (let i = 0; i < grain.data.length; i += 4) {
    const grainValue = (random() - .5) * 27
    for (let c = 0; c < 3; c++) grain.data[i + c] += grainValue
  }
  color.putImageData(grain, 0, 0)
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
  const light = (color) => new THREE.MeshBasicMaterial({ color, toneMapped: false })
  return {
    armor: metal('Armored steel', 0x9d9e9c, .86),
    casing: metal('Oxidized casings', 0x747570, .75, .97),
    bright: metal('Bare machined steel', 0xc0c2bf, .93, .72),
    gunmetal: metal('Dark structural steel', 0x515657, .81, .95),
    black: new THREE.MeshStandardMaterial({ color: 0x17191d, roughness: .88, metalness: .19, name: 'Bay interiors' }),
    glass: new THREE.MeshStandardMaterial({ color: 0x192a32, roughness: .24, metalness: .62, name: 'Tinted windows' }),
    rust: metal('Warm accent metal', 0x9f7556, .65, 1),
    white: light(0xd9e6eb), cyan: light(0x72c7df), warm: light(0xffb56e),
    brass: metal('Anodized titanium', 0xc09a71, .76),
    dim: light(0xbd854c),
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
    box: new RoundedBoxGeometry(1, 1, 1, 1, .055),
    strip: new THREE.BoxGeometry(1, 1, 1),
    disc: new THREE.CylinderGeometry(.5, .5, 1, 48),
    collar: new THREE.CylinderGeometry(.43, .5, 1, 48),
    sphere: new THREE.SphereGeometry(.5, 16, 10),
    pipe: new THREE.CylinderGeometry(.5, .5, 1, 10),
    cap: new THREE.SphereGeometry(.5, 48, 12, 0, TAU, 0, RIDGE),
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

function addUtilityBlocks(part, m, wrap, side) {
  const random = randomSequence(side > 0 ? 4945 : 7619)
  const groups = [
    [-8.68, .58, 3], [-7.48, .65, 4], [-6.38, .93, 4], [-5.42, 1.08, 5],
    [-4.29, .56, 5], [-2.53, .88, 6], [-1.07, .94, 5], [.38, .59, 5],
    [1.24, 1.12, 6], [3.94, .81, 6], [5.69, .55, 5], [7.02, .93, 4],
    [-5.08, -.54, 4], [-3.68, -.36, 5], [.54, -.78, 5], [3.44, -.72, 5], [6.63, -.51, 4],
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

function addEngineCluster(part, m, mount, size, side, halo) {
  const aft = new THREE.Vector3(Math.cos(engineCant), 0, side * Math.sin(engineCant))
  const lateral = aft.clone().cross(axisY).normalize()
  const vertical = lateral.clone().cross(aft)
  const position = mount.position.clone().addScaledVector(mount.normal, .167 * size)
  const quaternion = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(aft, vertical, lateral))
  const frame = { position, quaternion }
  const aim = new THREE.Quaternion().setFromUnitVectors(axisY, axisX)
  const add = (shape, material, x, y, z, dx, dy, dz, rotation) =>
    part(frame, shape, material, x * size, y * size, z * size, dx * size, dy * size, dz * size, rotation)

  add('cowling', m.gunmetal, 0, 0, 0, 1, 1, 1)
  // Ribbed thermal shroud and axial feed lines around each exhaust plenum.
  for (const sign of [-1, 1]) {
    for (let i = -3; i <= 3; i++) {
      const z = i * .226
      const y = sign * (.47 - .037 * (i / 3) ** 4)
      add('strip', m.casing, -.093, y, z, 1.026, .062, .21)
      add('strip', m.armor, -.188, y * 1.065, z, .541, .027, .147)
      for (let j = 0; j < 4; j++) {
        add('strip', m.gunmetal, .163 + j * .063, y * 1.065, z, .034, .017, .159)
      }
    }
    add('box', m.gunmetal, -.113, 0, sign * 1.052, 1.116, .38, .16)
    for (let i = -2; i <= 2; i++) {
      add('pipe', i === 0 ? m.brass : m.casing, -.088, i * .063, sign * 1.129, .042, .925, .042, aim)
    }
    for (const x of [-.43, .28]) add('strip', m.armor, x, 0, sign * 1.14, .068, .377, .069)
  }
  add('box', m.black, .335, 0, 0, .14, .560, 1.68)
  for (const z of nozzleOffsets) {
    halo(frame, .781 * size, 0, z * size, 1.33 * size, 0x71dcff, .59, true)
    for (let i = 0; i < 12; i++) {
      const a = TAU * i / 12
      add('pipe', m.brass, .643, Math.sin(a) * .257, z + Math.cos(a) * .257, .031, .19, .031, aim)
    }
    add('nozzle', m.gunmetal, .53, 0, z, .478, .31, .478, aim)
    add('ring', m.armor, .664, 0, z, .478, .56, .478, aim)
    add('disc', m.black, .612, 0, z, .38, .068, .38, aim)
    add('ring', m.cyan, .665, 0, z, .302, .38, .302, aim)
    add('disc', m.hot, .648, 0, z, .136, .033, .136, aim)
  }
  for (const z of [-.82, .82]) {
    add('strip', m.armor, .52, .305, z, .23, .037, .10)
    add('strip', m.warm, .727, -.242, z, .014, .036, .055)
  }
}

function addPipeRoutes(group, part, m) {
  const pipes = [[], []]
  for (const side of [1, -1]) {
    const routes = [[-8.6, -5.8, .41], [-4.6, -.20, .87], [.85, 4.55, .42], [5.14, 7.1, -.21], [-3.25, 1.4, -.60]]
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


function createHalos(group) {
  const context = drawingSurface(128, 128)
  const radial = context.createRadialGradient(64, 64, 0, 64, 64, 64)
  for (const [radius, alpha] of [[0, 1], [.13, .67], [.28, .28], [.56, .078], [1, 0]]) {
    radial.addColorStop(radius, 'rgba(255,255,255,' + alpha + ')')
  }
  context.fillStyle = radial
  context.fillRect(0, 0, 128, 128)
  const map = surfaceTexture(context)
  const engines = []
  function halo(frame, x, y, z, diameter, color, opacity, drive = false) {
    const material = new THREE.SpriteMaterial({
      map, color, transparent: true, opacity, blending: THREE.AdditiveBlending,
      depthWrite: false, toneMapped: false,
    })
    const lamp = new THREE.Sprite(material)
    lamp.position.set(x, y, z).applyQuaternion(frame.quaternion).add(frame.position)
    lamp.scale.setScalar(diameter)
    group.add(lamp)
    if (drive) engines.push({ lamp, diameter })
  }
  return { halo, engines }
}

// Stamp soft contact shadows into the unwrapped hull. Duplicate across the UV
// seam so the equatorial belt stays continuous even at grazing incidence.
function contactPainter() {
  const ctx = drawingSurface(2048, 1024)
  ctx.fillStyle = 'white'
  ctx.fillRect(0, 0, 2048, 1024)
  const texture = surfaceTexture(ctx)
  const shade = (x, angle, rx, rz) => {
    const speed = hullPoint(x, angle + .01).distanceTo(hullPoint(x, angle - .01)) / .02
    const v = 1 - THREE.MathUtils.euclideanModulo(angle / TAU, 1)
    for (const offset of [v - 1, v, v + 1]) {
      const extent = rz / speed / TAU
      if (offset < -extent || offset > 1 + extent) continue
      ctx.save()
      ctx.translate((x + 12.5) / 25 * 2048, offset * 1024)
      ctx.scale(rx / 25 * 2048, extent * 1024)
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1)
      g.addColorStop(0, '#000e')
      g.addColorStop(.56, '#000a')
      g.addColorStop(.74, '#0004')
      g.addColorStop(1, '#0000')
      ctx.fillStyle = g
      ctx.fillRect(-1, -1, 2, 2)
      ctx.restore()
    }
  }
  return { texture, shade }
}

function addArmor(station, part, m, skin, random) {
  const layers = new Map()
  function plate(material, x0, x1, a0, a1, lift, rows = 3, columns = 3) {
    if (!layers.has(material)) layers.set(material, [])
    layers.get(material).push(surfaceMesh(x0, x1, a0, a1, rows, columns, lift))
  }
  const dark = skin.clone()
  dark.color.setHex(0xb1aca9)
  for (const side of [1, -1]) {
    const mirror = angle => side === 1 ? angle : Math.PI - angle
    const band = (mat, x0, x1, a0, a1, lift, rows, cols) =>
      plate(mat, x0, x1, mirror(side === 1 ? a0 : a1), mirror(side === 1 ? a1 : a0), lift, rows, cols)
    band(m.black, -12.34, 12.34, -.077, .052, .009, 242, 8)
    for (const a of [-.062, .034]) {
      band(m.casing, -12.31, 12.31, a, a + .008, .032, 236, 2)
    }
    // Broad longitudinal strakes and bridge joints; short edge lights indicate
    // the scale of the otherwise featureless vacuum gap between them.
    for (let i = 0; i < 68; i++) {
      const x = -12.24 + .36 * i
      for (const [a, b] of [[-.187, -.079], [.061, .126]]) {
        band(i % 9 === 0 ? dark : skin, x, x + .351, a, b, .029)
      }
      for (let j = 0; j < 7; j++) {
        const f = hullFrame(x + j * .051, mirror(0))
        if (j === 0) part(f, 'strip', m.casing, 0, .036, 0, .028, .068, .165)
        for (const row of [-1, 1]) {
          if (random() < .43) continue
          const tint = random()
          part(f, 'strip', tint < .13 ? m.white : tint < .49 ? m.warm : m.dim,
            0, .032, row * .032, .013 + .022 * random(), .014, .015)
        }
      }
    }
    for (const x of [-9.98, -6.36, -.34, 5.53, 8.13, 9.02]) {
      const low = x > 8 ? -1.54 : -.96
      const high = x > 8 ? 1.54 : .61
      for (const [d, w, lift, mat] of [[-.17, .34, .022, m.gunmetal], [-.145, .116, .059, skin],
        [.013, .042, .058, m.casing], [.086, .061, .047, m.armor]]) {
        band(mat, x + d, x + d + w, low, high, lift, 3, 96)
      }
    }
    for (let row = 0; row < 31; row++) {
      const a = (row - 15) * .098
      if (Math.abs(a) < .21) continue
      for (let i = 0; i < 25; i++) {
        if (random() > .41) continue
        const x = -11.8 + (i + random() * .25) * .93
        band(random() > .5 ? dark : skin, x, x + .29 + random() * .61, a, a + .043 + .049 * random(), .018)
      }
    }
  }
  for (const [mat, parts] of layers) {
    const mesh = new THREE.Mesh(mergeGeometries(parts), mat)
    mesh.name = 'Armor strakes'
    station.add(mesh)
    parts.forEach(g => g.dispose())
  }
}

// The maintenance gantry and starboard dock share this transform.
export function dockFrame(side = 1) {
  const frame = hullFrame(3.49, side === 1 ? -.291 : Math.PI + .291)
  frame.quaternion.setFromAxisAngle(axisY, Math.atan2(frame.normal.x, frame.normal.z))
  return frame
}

export function createStation() {
  const station = new THREE.Group()
  station.name = 'T-HUni Station'
  const m = materialPalette()
  m.apron = m.gunmetal.clone()
  m.apron.emissive.setHex(0x6f3618)
  m.door = m.casing.clone()
  m.door.emissive.setHex(0x452816)
  const { texture, shade } = contactPainter()
  const skin = new THREE.MeshStandardMaterial({
    ...createArmorMaps(), name: 'Hull plate steel', color: 0xd4d2d7,
    aoMap: texture, bumpScale: .023, roughness: 1, metalness: .67,
  })
  const hull = new THREE.Mesh(surfaceMesh(-12.49, 12.49, 0, TAU, 244, 192, 0, true), skin)
  station.add(hull)

  const { halo, engines } = createHalos(station)
  const random = randomSequence(150719)
  const fabric = fabrication()
  const part = fabric.part
  addArmor(station, part, m, skin, random)
  function dome(x, a, radius, type = '') {
    const f = hullFrame(x, a)
    // Level the observation decks, embedding their downhill foundations.
    f.quaternion.slerp(new THREE.Quaternion(), .75)
    f.position.y -= .061 * radius
    shade(x, a, radius * 1.81, radius * 1.77)
    habitat(part, m, f, radius, type, random, halo)
  }
  dome(-6.15, RIDGE, 1.52, 'bridge')
  dome(-9.04, RIDGE, .68, 'relay')
  dome(-2.94, RIDGE, .72, 'radar')
  dome(1.37, RIDGE, .98, 'relay')
  dome(5.24, RIDGE, .42)
  for (const side of [1, -1]) {
    const mirror = angle => side === 1 ? angle : Math.PI - angle
    const wrap = (x, a) => hullFrame(x, mirror(a))
    for (const [x, a, radius, type] of [
      [-8.26, .66, .58], [-6.15, .82, .84, 'relay'], [-4.43, .4, .53],
      [-3.92, 1.04, .69], [-2.41, .68, .59, 'relay'], [-.81, 1.04, .84],
      [.49, .41, .51], [3.44, 1.19, .71], [4.82, .58, 1.03], [7.47, .87, .56, 'relay'],
    ]) dome(x, mirror(a), radius, type)
    for (const [x, a, length, width, bays] of [
      [-9.61, .36, 1.18, .45, 4], [-6.1, .26, 1.8, .56, 5],
      [-3.34, .25, 1.78, .51, 5], [-1.6, .47, 1.75, .63, 4],
      [.55, .76, 2.34, .76, 6], [1.86, .96, 2.77, .64, 6],
      [2.42, .26, 2.41, .58, 7], [6.44, .27, 1.98, .55, 5],
      [3.93, 1.45, 2.48, .64, 6], [-4.61, -.43, 2.07, .57, 5],
      [-1.53, -.35, 2.53, .66, 6], [1.78, -.94, 2.92, .93, 7],
      [6.15, -.42, 1.75, .5, 5], [5.6, -1.26, 2.53, .77, 5],
    ]) {
      shade(x, mirror(a), length * .83, width * 1.39)
      radiator(part, m, wrap(x, a), length, width, bays, random)
    }
    // Protected service galleries follow the hull, with intermittent dark
    // compartments and structural piers between illuminated sections.
    for (const [left, right, a] of [
      [-11.4, -7, .194], [-7.3, -4.3, .499], [-5, 1.55, -.226],
      [-1.91, 5.39, .176], [.3, 4.83, .536], [4.96, 8.03, -.261],
      [-8.52, -4.1, -.68], [-4, 3.36, -1.48], [5.5, 8.5, .673],
      [-4.4, -.03, 1.34], [2.9, 6.28, .804], [-1.8, 2.3, -.72],
    ]) {
      for (let x = left; x < right; x += .167) {
        const f = wrap(x, a)
        part(f, 'strip', m.gunmetal, 0, .032, 0, .165, .119, .19)
        part(f, 'strip', m.black, 0, .096, 0, .161, .015, .127)
        part(f, 'strip', m.casing, 0, .113, -.084, .154, .038, .041)
        if (random() < .21) {
          part(f, 'strip', m.armor, 0, .118, 0, .059, .044, .18)
          continue
        }
        for (let i = 0; i < 4; i++) {
          if (random() < .29) continue
          part(f, 'strip', random() < .65 ? m.dim : m.warm, (i - 1.5) * .038, .108, .008, .021, .016, .023)
        }
      }
    }
    addUtilityBlocks(part, m, wrap, side)
    dock(part, m, dockFrame(side), .88, halo)
    shade(3.49, mirror(-.291), 2.1, .92)
    for (const [x, a, size] of [[6.31, 1.21, .81], [7.48, -.79, .64], [-2.16, -1.18, .55]]) {
      const f = wrap(x, a)
      cargoWell(part, m, f, size, halo)
      shade(x, mirror(a), 2.24 * size, 1.04 * size)
    }
    for (const [x, a, size] of [[9.11, .48, .97], [11.14, .98, .87], [9.17, -.54, .88], [11.15, -.99, .81]]) {
      addEngineCluster(part, m, wrap(x, a), size, side, halo)
      shade(x, mirror(a), 1.85, 1.64)
    }
  }
  // Axial service coupler with latch jaws at the stern.
  const tail = { position: hullPoint(12.49, 0).setZ(0), quaternion: new THREE.Quaternion() }
  const axial = new THREE.Quaternion().setFromUnitVectors(axisY, axisX)
  for (const [shape, mat, x, d, len] of [
    ['disc', m.gunmetal, -.097, 1.095, .21], ['disc', m.black, .018, .86, .033],
    ['ring', m.casing, .028, .85, .51], ['ring', m.brass, .051, .594, .33],
    ['disc', m.casing, .052, .488, .043],
  ]) part(tail, shape, mat, x, 0, 0, d, len, d, axial)
  for (let i = 0; i < 16; i++) {
    const a = i * TAU / 16
    const tilt = new THREE.Quaternion().setFromAxisAngle(axisX, -a)
    part(tail, 'strip', m.armor, .032, .48 * Math.sin(a), .48 * Math.cos(a), .073, .12, .071, tilt)
    part(tail, 'strip', m.dim, .077, .48 * Math.sin(a), .48 * Math.cos(a), .022, .048, .022, tilt)
  }
  addPipeRoutes(station, part, m)
  fabric.addTo(station)
  function setDrive(level) {
    const power = THREE.MathUtils.clamp(level, 0, 1)
    m.cyan.color.setHex(0x273337).lerp(new THREE.Color(0x78cde5), power)
    m.hot.color.setHex(0x273137).lerp(new THREE.Color(0xace3f3), power).multiplyScalar(1 + power * 1.85)
    for (const { lamp, diameter } of engines) {
      lamp.material.opacity = power * 1.27
      lamp.scale.setScalar(diameter * (.75 + power))
    }
  }
  return { station, setDrive }
}
