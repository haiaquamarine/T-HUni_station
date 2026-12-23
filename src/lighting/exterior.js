import { modes } from './modes.js'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { randomSequence } from '../core/random.js'

export function createRenderer() {
  const renderer = new THREE.WebGLRenderer({
    antialias: true, alpha: true, logarithmicDepthBuffer: true, powerPreference: 'high-performance',
  })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7))
  renderer.setClearColor(0x080e1c, 0)
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.01
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true
  return renderer
}

export function addLighting(scene, renderer) {
  const room = new RoomEnvironment()
  const pmrem = new THREE.PMREMGenerator(renderer)
  const reflection = pmrem.fromScene(room, .034)
  scene.environment = reflection.texture
  scene.environmentIntensity = .215
  scene.environmentRotation.y = .83
  pmrem.dispose()
  room.dispose()

  const key = new THREE.DirectionalLight(0xffeadc, 4.35)
  key.position.set(-33, 21, -9)
  key.target.position.set(0, 1.7, 0)
  key.castShadow = true
  Object.assign(key.shadow.camera, { left: -17, right: 17, top: 14, bottom: -14, near: 12, far: 70 })
  key.shadow.camera.updateProjectionMatrix()
  key.shadow.mapSize.set(2048, 2048)
  key.shadow.bias = -.00016
  key.shadow.normalBias = .018
  key.shadow.radius = 2.5

  const fill = new THREE.DirectionalLight(0xd8def1, .77)
  fill.position.set(13, 14, 19)
  const rim = new THREE.DirectionalLight(0xdbeaff, .97)
  rim.position.set(18, 7, -26)
  const bounce = new THREE.HemisphereLight(0xb3bdc9, 0x989298, .64)
  scene.add(key, key.target, fill, rim, bounce)
  const lamps = []
  const clay = new THREE.MeshStandardMaterial({color:0x989898, roughness:.86})
  const originals = new Map()
  let exposure = 1
  return {
    addBay(frame) {
      const lamp = new THREE.PointLight(0xff984a, 0, 1.65)
      lamp.position.set(0,.05,.74).applyQuaternion(frame.quaternion).add(frame.position)
      scene.add(lamp)
      lamps.push(lamp)
    },
    expose(scale = 1) { renderer.toneMappingExposure = exposure * scale },
    apply(id, light, grey, station) {
      const [xyz, color, , strength, front, edge, sky, env, ev, local] = modes[id]
      key.position.fromArray(xyz)
      key.color.setHex(color)
      key.intensity = strength
      fill.intensity = front
      rim.intensity = edge
      bounce.intensity = sky
      bounce.groundColor.setHex(id === 'orbit' ? 0x699eff : 0x989298)
      scene.environmentIntensity = env
      exposure = ev
      this.expose()
      for (const lamp of lamps) {
        lamp.visible = !light && local > 0
        lamp.intensity = local
        lamp.color.setHex(id === 'alarm' ? 0xff2912 : 0xffaf65)
      }
      station.traverse(object => {
        if (object.isSprite) object.visible = !grey && !light
        if (!object.isMesh) return
        if (!originals.has(object)) originals.set(object,object.material)
        object.material = grey ? clay : originals.get(object)
      })
      renderer.shadowMap.enabled = !light
      renderer.shadowMap.needsUpdate = true
    },
  }
}

export function createStars() {
  const random = randomSequence(341)
  const coordinates = []
  const colors = []
  for (let i = 0; i < 2250; i++) {
    const angle = random() * Math.PI * 2
    const y = random() * 2 - 1
    const xz = Math.sqrt(1 - y * y)
    const radius = 175 + random() * 15
    coordinates.push(Math.cos(angle) * xz * radius, y * radius, Math.sin(angle) * xz * radius)
    const shade = .15 + Math.pow(random(), 2) * .56
    colors.push(shade * .83, shade * .92, shade)
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(coordinates, 3))
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  return new THREE.Points(geometry, new THREE.PointsMaterial({
    size: .9, sizeAttenuation: false, vertexColors: true, transparent: true, opacity: .59,
  }))
}
