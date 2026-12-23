import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { dockFrame } from './hull.js'

const hardware = {
  round: new RoundedBoxGeometry(1, 1, 1, 2, .075),
  box: new THREE.BoxGeometry(1, 1, 1),
  sphere: new THREE.SphereGeometry(.5, 30, 18),
  tube: new THREE.CylinderGeometry(.5, .5, 1, 16),
}

function steel(color, roughness = .64) {
  return new THREE.MeshStandardMaterial({ color, metalness: .47, roughness })
}

function add(group, geometry, material, position, scale) {
  const mesh = new THREE.Mesh(hardware[geometry], material)
  mesh.position.set(...position)
  mesh.scale.set(...scale)
  group.add(mesh)
  return mesh
}

function bar(group, material, start, end, radius) {
  const a = new THREE.Vector3(...start)
  const b = new THREE.Vector3(...end)
  const center = a.clone().lerp(b, .5)
  const mesh = add(group, 'tube', material, center.toArray(), [radius * 2, a.distanceTo(b), radius * 2])
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.sub(a).normalize())
}

function makeDeck() {
  const deck = new THREE.Group()
  const slate = steel(0x334353)
  const edge = steel(0x3b4a57)
  const dark = steel(0x151f2a)
  const amber = steel(0xb2783c, .7)
  const lamp = new THREE.MeshBasicMaterial({ color: 0xffc38a })
  const white = new THREE.MeshBasicMaterial({ color: 0xf0efe8 })

  add(deck, 'round', slate, [0, -.60, -4.4], [31.5, 1.25, 27])
  add(deck, 'round', dark, [0, -1.80, -35], [22.0, 2.1, 72])
  for (let x = -14; x <= 14; x += 2) {
    for (let z = -16; z <= 8; z += 2) {
      add(deck, 'box', (x + z) % 6 === 0 ? edge : slate, [x, .014, z], [1.964, .026, 1.964])
    }
  }
  for (const x of [-15.2, 15.2]) {
    add(deck, 'round', dark, [x, .08, -4.2], [.48, .21, 26.7])
    for (let z = -16; z < 9; z += 4) {
      bar(deck, edge, [x, 0, z], [x, 1.08, z], .039)
      add(deck, 'box', lamp, [x * .977, .15, z], [.12, .021, .48])
    }
    for (const y of [.52, 1.04]) {
      bar(deck, amber, [x, y, -16], [x, y, 8.58], .034)
    }
  }
  for (let x = -15.2; x <= 15.25; x += 3.8) {
    bar(deck, edge, [x, 0, 8.58], [x, 1.08, 8.58], .047)
  }
  for (const y of [.52, 1.04]) {
    bar(deck, amber, [-15.2, y, 8.58], [15.2, y, 8.58], .039)
  }
  for (let i = 0; i < 16; i++) {
    const paint = add(deck, 'box', amber, [-14.2 + i * 1.90, .035, 7.92], [.78, .008, .13])
    paint.rotation.y = -.35
  }

  // An enclosed outer airlock and its visible attachment into the bay structure.
  add(deck, 'round', edge, [0, 2.05, -17.4], [16.7, 4.1, 4.0])
  add(deck, 'round', dark, [0, 1.82, -15.30], [4.25, 3.65, .35])
  add(deck, 'round', slate, [0, 1.81, -15.09], [3.58, 3.27, .16])
  add(deck, 'box', dark, [0, 1.78, -14.999], [.026, 3.1, .014])
  for (const x of [-2.24, 2.24]) {
    add(deck, 'box', lamp, [x, 1.85, -15.03], [.083, 2.8, .060])
    add(deck, 'box', white, [x * 1.43, 2.05, -15.20], [.21, .12, .11])
  }

  for (const [x, z] of [[-10, -11], [-7.75, -10.7], [11.6, -9.5], [8.5, -12.3], [10.35, 1.1]]) {
    add(deck, 'round', dark, [x, .40, z], [1.86, .78, 1.38])
    add(deck, 'round', slate, [x, .44, z], [1.79, .63, 1.40])
    for (const rx of [-.64, .64]) {
      add(deck, 'box', edge, [x + rx, .84, z], [.12, .12, 1.27])
    }
    add(deck, 'box', amber, [x - .49, .46, z + .71], [.53, .15, .028])
  }

  // Magnetic service walk. The rung clear span is 480 mm. A twin conduit
  // passes above the lock and terminates in cabinets on either side.
  for (const s of [-1,1]) {
    const x = s*7.3
    add(deck,'round',dark,[x,1.52,-15.13],[1.12,2.95,.61])
    add(deck,'round',edge,[x,1.52,-14.82],[.96,2.8,.12])
    for (let i=0;i<8;i++) add(deck,'box',dark,[x,1.75+i*.11,-14.74],[.76,.048,.06])
    for (const d of [-.28,.28]) {
      bar(deck,edge,[x+d,2.94,-15],[x+d,3.89,-15],.063)
      add(deck,'box',amber,[x+d,3.08,-15],[.18,.06,.18])
      bar(deck,edge,[x+d,1.19,-14.73],[x+d,1.62,-14.73],.026)
    }
    for (let i=0;i<24;i++) {
      const z = i-15
      add(deck,'box',dark,[s*12,.035,z],[.85,.02,.95])
      for (let k=0;k<6;k++) add(deck,'box',edge,[s*12,.055,z-.38+.15*k],[.78,.03,.097])
    }
  }
  for (const h of [3.68,3.89]) {
    bar(deck,edge,[-7.58,h,-15],[7.58,h,-15],.063)
    for(let x=-7;x<=7;x++) add(deck,'box',dark,[x,h,-15.18],[.09,.21,.44])
  }
  for (const x of [4.95,5.49]) {
    bar(deck,amber,[x,.03,-15.06],[x,4.8,-15.06],.03)
    for (let j=0;j<5;j++) bar(deck,edge,[x,.22+j*.89,-15.37],[x,.22+j*.89,-15.06],.024)
  }
  for (let j=0;j<14;j++) bar(deck,edge,[4.95,.28+j*.28,-15.06],[5.49,.28+j*.28,-15.06],.021)
  // Anchor shoes, weld beads and fasteners at each rail post.
  for (let x=-15.2;x<=15.25;x+=3.8) {
    add(deck,'box',dark,[x,.054,8.58],[.37,.059,.34])
    for (const sign of [-1,1]) {
      bar(deck,edge,[x-.17,.038,8.58+sign*.17],[x+.17,.038,8.58+sign*.17],.011)
      for (const dx of [-.126,.126])
        add(deck,'tube',edge,[x+dx,.095,8.58+sign*.11],[.046,.029,.046])
    }
  }
  for (const x of [-2,2]) {
    for(let i=0;i<17;i++) add(deck,'box',amber,[x,.031,-13+i],[.067,.006,.77])
    for(let i=0;i<5;i++) add(deck,'box',lamp,[x,.04,-13+i*4],[.19,.012,.10])
  }

  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 128
  const context = canvas.getContext('2d')
  context.fillStyle = '#1c2833'
  context.fillRect(0, 0, 512, 128)
  context.fillStyle = '#e9b16f'
  context.fillRect(0, 0, 512, 9)
  context.font = 'bold 64px sans-serif'
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.fillText('THU / 04', 256, 75)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(3.3, .825), new THREE.MeshBasicMaterial({ map: texture }))
  sign.position.set(-5.20, 2.67, -15.37)
  deck.add(sign)
  const geometryByMaterial = new Map()
  for (const mesh of [...deck.children]) {
    if (mesh === sign) continue
    mesh.updateMatrix()
    const material = mesh.material
    if (!geometryByMaterial.has(material)) geometryByMaterial.set(material, [])
    const geometry = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone()
    geometryByMaterial.get(material).push(geometry.applyMatrix4(mesh.matrix))
    deck.remove(mesh)
  }
  for (const [material, geometries] of geometryByMaterial) {
    deck.add(new THREE.Mesh(mergeGeometries(geometries), material))
    geometries.forEach((geometry) => geometry.dispose())
  }
  return deck
}

function makeAstronaut() {
  const person = new THREE.Group()
  const suit = new THREE.MeshStandardMaterial({ color: 0xcfdbdf, roughness: .78, metalness: .06 })
  const joint = new THREE.MeshStandardMaterial({ color: 0x233643, roughness: .85 })
  const lining = new THREE.MeshStandardMaterial({ color: 0x17202c, roughness: .77 })
  const trim = steel(0xce723c, .48)
  const hardwareLight = steel(0x879dae)
  const blueLight = new THREE.MeshBasicMaterial({ color: 0x93d7fa })
  const whiteLight = new THREE.MeshBasicMaterial({ color: 0xe5f5f9 })

  add(person, 'sphere', suit, [0, 1.215, 0], [.435, .56, .285])
  add(person, 'round', joint, [0, .930, .002], [.312, .203, .249])
  add(person, 'round', lining, [0, 1.285, -.165], [.365, .450, .151])
  add(person, 'round', hardwareLight, [0, 1.31, -.229], [.288, .341, .068])
  add(person, 'round', lining, [0, 1.292, .145], [.212, .167, .057])
  add(person, 'round', hardwareLight, [0, 1.31, .179], [.173, .124, .025])
  for (let i = 0; i < 4; i++) {
    add(person, 'box', i === 0 ? whiteLight : blueLight, [-.054 + i * .036, 1.321, .194], [.014, .013, .003])
  }
  add(person, 'round', trim, [0, 1.016, .116], [.279, .045, .047])
  add(person, 'tube', hardwareLight, [0, 1.489, .016], [.332, .081, .300])
  add(person, 'tube', lining, [0, 1.531, .016], [.300, .038, .273])

  for (const sign of [-1, 1]) {
    const shoulder = [.203 * sign, 1.365, -.006]
    const elbow = [.307 * sign, 1.143, -.016]
    const wrist = [.303 * sign, .971, .037]
    bar(person, suit, shoulder, elbow, .087)
    add(person, 'sphere', suit, shoulder, [.195, .190, .176])
    add(person, 'sphere', joint, elbow, [.154, .135, .145])
    bar(person, suit, elbow, wrist, .070)
    add(person, 'sphere', trim, [.301 * sign, 1.016, .024], [.140, .043, .117])
    add(person, 'sphere', lining, [.303 * sign, .925, .051], [.111, .131, .107])
    const hip = [.094 * sign, .888, -.015]
    const knee = [.110 * sign, .502, .016]
    const ankle = [.131 * sign, .145, -.024]
    bar(person, suit, hip, knee, .094)
    bar(person, suit, knee, ankle, .079)
    add(person, 'round', joint, knee, [.165, .132, .181])
    add(person, 'round', hardwareLight, [.111 * sign, .518, .104], [.124, .095, .039])
    add(person, 'round', lining, [.133 * sign, .080, .035], [.174, .161, .312])
    add(person, 'round', joint, [.133 * sign, .028, .048], [.183, .054, .325])
    add(person, 'round', trim, [.193 * sign, .652, .004], [.026, .116, .119])
  }

  const helmet = new THREE.Group()
  helmet.position.set(0, 1.671, .021)
  person.add(helmet)
  // Open the spherical shell along +Z, with a separate, inward-facing liner.
  const shellGeometry = new THREE.SphereGeometry(1, 48, 24, 0, 2 * Math.PI, 0, 1.76)
    .rotateX(-Math.PI / 2)
  const shell = new THREE.Mesh(shellGeometry, suit)
  shell.scale.set(.184, .171, .160)
  helmet.add(shell)
  const padding = lining.clone()
  padding.side = THREE.BackSide
  const inner = new THREE.Mesh(shellGeometry, padding)
  inner.scale.set(.18, .166, .155)
  helmet.add(inner)

  add(helmet, 'tube', lining, [0, -.116, .016], [.284, .046, .25])
  add(helmet, 'tube', joint, [0, -.093, .015], [.217, .025, .21])
  const gasket = new THREE.Mesh(new THREE.TorusGeometry(1, .052, 12, 64), lining)
  gasket.position.z = .038
  gasket.scale.set(.176, .160, .11)
  helmet.add(gasket)

  const visor = new THREE.Mesh(new THREE.SphereGeometry(1, 44, 24), new THREE.MeshPhysicalMaterial({
    color: 0xb9e9fa, roughness: .19, metalness: .05, opacity: .10, transparent: true,
    depthWrite: false, side: THREE.FrontSide,
  }))
  visor.scale.set(.176, .160, .174)
  visor.position.z = .020
  visor.renderOrder = 4
  helmet.add(visor)
  for (const side of [-1, 1]) {
    add(helmet, 'round', lining, [side * .175, -.019, .037], [.030, .095, .080])
    add(helmet, 'box', blueLight, [side * .185, -.014, .079], [.013, .030, .008])
  }

  const assetRoot = import.meta.env.BASE_URL + 'assets/'
  const loader = new THREE.TextureLoader()
  const scannedHead = Promise.all([
    new GLTFLoader().loadAsync(assetRoot + 'LeePerrySmith.glb'),
    loader.loadAsync(assetRoot + 'LeePerrySmith-color.jpg'),
    loader.loadAsync(assetRoot + 'LeePerrySmith-normal.jpg'),
  ]).then(([gltf, color, normal]) => {
    const face = gltf.scene.getObjectByName('LeePerrySmith')
    color.colorSpace = THREE.SRGBColorSpace
    face.material = new THREE.MeshStandardMaterial({
      map: color, normalMap: normal, normalScale: new THREE.Vector2(.74, .74), roughness: .73,
    })
    face.scale.set(.031, .038, .038)
    face.position.set(0, -.018, .019)
    helmet.add(face)
  })

  return { person, scannedHead }
}

export function createDeckLayout() {
  const opening = dockFrame()
  const surface = new THREE.Vector3(0, -.291, .961).applyQuaternion(opening.quaternion).add(opening.position)
  const orientation = Math.atan2(opening.normal.x, opening.normal.z)
  const group = new THREE.Group()
  group.position.copy(surface)
  group.rotation.y = orientation
  group.scale.setScalar(.001)

  group.updateMatrixWorld(true)
  const world = (x, y, z) => group.localToWorld(new THREE.Vector3(x, y, z))
  const faceTarget = world(-3.4, 1.69, 4.86)
  const facePosition = world(-3.19, 1.76, 5.57)
  const deckPosition = world(10.1, 9.5, 24.5)
  return { group, world, faceTarget, facePosition, deckPosition }
}

export function createMaintenancePlatform() {
  const { group, world, faceTarget, facePosition, deckPosition } = createDeckLayout()
  const deck = makeDeck()
  group.add(deck)
  const { person, scannedHead } = makeAstronaut()
  person.position.set(-3.4, .03, 4.8)
  group.add(person)
  const localLight = new THREE.DirectionalLight(0xf6e5dd, 2.1)
  localLight.position.copy(world(9, 12, 23))
  localLight.target.position.copy(faceTarget)

  return { group, world, faceTarget, facePosition, deckPosition, localLight, scannedHead }
}
