import { finishes, weather } from './materials/finish.js'
import { gantry } from './engineering/gantry.js'
import { blueprints } from './architecture/districts.js'
import { serviceStrips } from './engineering/armor.js'
import { radiatorBanks, sockets } from './engineering/layout.js'
export { sockets } from './engineering/layout.js'
import { randomSequence } from './core/random.js'
import { drawingSurface, surfaceTexture, createArmorMaps, materialPalette } from './materials/steel.js'
export { randomSequence } from './core/random.js'
import { engineCant, nozzleOffsets } from './propulsion.js'
import { habitat, radiator, dock, cargoWell } from './shipyards.js'
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

// Positions and dimensions are in kilometers. Positive X points toward the stern.
// Each station gives X, half-beam at the armor belt, and height above and below it.
const stations = [
  [-12.49, .27, .12, .11], [-12.42, .55, .21, .19],
  [-12.15, .86, .305, .26], [-11.40, 1.39, .53, .46],
  [-9.50, 2.55, 1.05, .92], [-7, 3.94, 1.88, 1.35],
  [-4.5, 5.08, 2.57, 1.63], [-1, 6.25, 2.97, 1.86],
  [2.75, 7.02, 3.07, 1.98], [4.7, 7.32, 3.05, 1.97],
  [5.95, 7.29, 2.96, 1.88], [7.62, 6.66, 2.66, 1.72],
  [9.45, 5.32, 2.13, 1.45], [11.18, 3.47, 1.47, 1.08],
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

// Monotone cubic Hermite interpolation. Zero tangents at extrema keep
// the beam inside the station envelope, including around the aft shoulders.
function loft(column) {
  const slopes = stations.slice(1).map(([x, ...values], i) =>
    (values[column - 1] - stations[i][column]) / (x - stations[i][0]))
  const tangent = stations.map((_, i) => {
    const a = slopes[i - 1], b = slopes[i]
    if (i === 0) return b
    if (i === slopes.length) return a
    return a * b <= 0 ? 0 : 2 * a * b / (a + b)
  })
  return x => {
    const i = stations.findIndex(row => row[0] > x)
    if (i <= 0) return stations[i === 0 ? 0 : stations.length - 1][column]
    const left = stations[i - 1], right = stations[i]
    const h = right[0] - left[0], t = (x - left[0]) / h
    return THREE.MathUtils.lerp(left[column], right[column], t * t * (3 - 2 * t))
      + h * t * (1 - t) * ((1 - t) * tangent[i - 1] - t * tangent[i])
  }
}
const beamAt = loft(1), crownAt = loft(2), keelAt = loft(3)

export function hullPoint(x, angle, recessed = true) {
  const cosine = Math.cos(angle)
  const sine = Math.sin(angle)
  const quarterAngle = Math.atan2(Math.abs(sine), Math.abs(cosine))
  const section = sine >= 0 ? dorsalSection : ventralSection
  const rise = sine >= 0 ? crownAt(x) : keelAt(x)
  const beam = .934 * beamAt(x)
  const y = Math.sign(sine) * rise * sampleProfile(section, quarterAngle, 1, .048)
  const z = Math.sign(cosine) * beam * sampleProfile(section, quarterAngle, 2, .09)
  // Recess the continuous pressure shell below the engines. Use the same
  // displacement for every armor layer, across both sides of the angular seam.
  let inset = 0
  if (recessed && x > 7.7) {
    for (const [sx, sa, scale] of sockets) {
      const u = (x - sx - .32) / (1.45 * scale)
      const v = (Math.sign(sine) * quarterAngle - sa) / (sx < 10 ? .41 : .55)
      inset += .21 * (1 - THREE.MathUtils.smoothstep(u * u + v * v, .15, 1))
    }
  }
  return new THREE.Vector3(x, y * (1 - inset), z * (1 - inset))
}

export function hullFrame(x, angle, recessed = true) {
  const position = hullPoint(x, angle, recessed)
  const fore = hullPoint(x + .005, angle, recessed).sub(hullPoint(x - .005, angle, recessed)).normalize()
  const around = hullPoint(x, angle + .005, recessed).sub(hullPoint(x, angle - .005, recessed)).normalize()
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
  const panel = new THREE.Shape()
  for (const [i, [x, y]] of [[-.48, -.31], [-.40, -.46], [.37, -.46], [.48, -.24],
    [.48, .30], [.40, .46], [-.36, .46], [-.48, .26]].entries()) {
    if (i === 0) panel.moveTo(x, y)
    else panel.lineTo(x, y)
  }
  panel.closePath()
  const shapes = {
    chamfer: new THREE.ExtrudeGeometry(panel, {
      depth: .78, bevelSegments: 1, bevelSize: .022, bevelThickness: .11,
    }).center().rotateX(-RIDGE),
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

export function engineFrame(mount, size, side) {
  const aft = new THREE.Vector3(Math.cos(engineCant), 0, side * Math.sin(engineCant))
  const lateral = aft.clone().cross(axisY).normalize()
  const vertical = lateral.clone().cross(aft)
  const position = mount.position.clone().addScaledVector(mount.normal, -.054 * size)
  const quaternion = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(aft, vertical, lateral))
  return { position, quaternion, aft }
}

function addEngineCluster(part, m, mount, size, side, halo) {
  const frame = engineFrame(mount, size, side)
  const aim = new THREE.Quaternion().setFromUnitVectors(axisY, axisX)
  const add = (shape, material, x, y, z, dx, dy, dz, rotation) =>
    part(frame, shape, material, x * size, y * size, z * size, dx * size, dy * size, dz * size, rotation)

  add('cowling', m.gunmetal, 0, 0, 0, 1, 1, 1)
  add('cowling', m.casing, -.44, 0, 0, 1.22, 1.23, 1.14)
  add('cowling', m.casing, -.87, 0, 0, 1.4, 1.28, 1.19)
  // Shoulder fairing, load yokes and independent attitude jets outside the main bells.
  for (const s of [-1,1]) {
    for (const x of [-1.26,-.9,-.54]) {
      add('chamfer', m.gunmetal, x, s*.54, 0, .31,.081,1.39)
      for (const z of [-.49,0,.49]) {
        add('strip', m.casing, x, s*.584, z, .28,.033,.448)
        add('strip', m.zinc, x-.12, s*.602, z, .017,.01,.37)
      }
    }
    add('box',m.carbon,-.55,.04,s*1.18,.38,.39,.15)
    for (const x of [-.64,-.47]) {
      add('nozzle',m.nickel,x,.25,s*1.18,.125,.09,.125)
      add('disc',m.black,x,.276,s*1.18,.106,.012,.106)
    }
  }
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
    add('nozzle', m.temper, .53, 0, z, .478, .31, .478, aim)
    add('ring', m.blueing, .664, 0, z, .478, .56, .478, aim)
    add('disc', m.carbide, .612, 0, z, .38, .068, .38, aim)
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
  const m = { ...materialPalette(), ...finishes() }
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

  const banks = []
  const { halo, engines } = createHalos(station)
  const random = randomSequence(150719)
  const fabric = fabrication()
  const part = fabric.part
  addArmor(station, part, m, skin, random)
  const districts = []
  // Keep the central bridge; alternate supporting buildings between flanks.
  const assignments = [0, 21, 9, 31, 20, 5, 22, 14, 6, 13, 17, 27, 25, 18, 33,
    10, 23, 3, 7, 15, 12, 28, 26, 19, 35]
  function dome(x, a, radius, type = '') {
    const plan = blueprints[assignments[districts.length]]
    radius *= plan.radius
    const f = hullFrame(x, a)
    // Level the observation decks, embedding their downhill foundations.
    f.quaternion.slerp(new THREE.Quaternion(), .75)
    f.position.y -= (type === 'bridge' ? .062 : .134) * radius
    part(f, 'collar', m.casing, 0, -.21 * radius, 0, 2.64 * radius, .42 * radius, 2.64 * radius)
    shade(x, a, radius * 1.81, radius * 1.77)
    districts.push({ id: plan.id, x, a, radius, district: plan.district,
      position: f.position.toArray(), clearance: radius * plan.clearance })
    habitat(part, m, f, radius, type, random, halo, plan)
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
    for (const [x, a, length, width, bays] of radiatorBanks) {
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
    serviceStrips(part, m, wrap, side)
    addUtilityBlocks(part, m, wrap, side)
    dock(part, m, dockFrame(side), .88, halo)
    gantry(part, m, dockFrame(side))
    shade(3.49, mirror(-.291), 2.1, .92)
    for (const [x, a, size] of [[6.31, 1.21, .81], [7.48, -.79, .64], [-2.16, -1.18, .55]]) {
      const f = wrap(x, a)
      cargoWell(part, m, f, size, halo)
      shade(x, mirror(a), 2.24 * size, 1.04 * size)
    }
    for (const [x, a, size] of sockets) {
      const bank = { cyan:m.cyan.clone(), hot:m.hot.clone(), temper:m.temper.clone() }
      bank.cyan.name = 'DriveRing_'+banks.length
      bank.hot.name = 'DriveCore_'+banks.length
      bank.temper.name = 'DriveLiner_'+banks.length
      banks.push(bank)
      addEngineCluster(part, { ...m, ...bank }, hullFrame(x, mirror(a), false), size, side, halo)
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
  weather(station)
  function setDrive(level) {
    banks.forEach((bank,i) => {
      const power = THREE.MathUtils.clamp(Array.isArray(level) ? level[i] : level,0,1)
      bank.cyan.color.setHex(0x273337).lerp(new THREE.Color(0x78cde5), power)
      bank.hot.color.setHex(0x273137).lerp(new THREE.Color(0xace3f3), power).multiplyScalar(1 + power * 1.85)
      bank.temper.emissive.setHex(0x4888ab).multiplyScalar(power*.8)
      for (const { lamp, diameter } of engines.slice(i*3,i*3+3)) {
        lamp.material.opacity = power * 1.27
        lamp.scale.setScalar(diameter * (.75 + power))
      }
    })
  }
  station.userData.districts = districts
  return { station, setDrive }
}

export function driveMounts() {
  return [1, -1].flatMap(side => sockets.map(([x, a, size]) =>
    ({ ...engineFrame(hullFrame(x, side === 1 ? a : Math.PI - a, false), size, side), size })))
}
