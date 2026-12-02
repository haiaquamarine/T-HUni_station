import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { createStation, hullFrame, randomSequence } from './hull.js'
import { createMaintenancePlatform } from './maintenance.js'
import './style.css'

const host = document.querySelector('#canvas-host')
const viewer = document.querySelector('#viewer')
const personMarker = document.querySelector('#person-marker')
const status = document.querySelector('#status')
const viewLabel = document.querySelector('#active-view')
const distanceLabel = document.querySelector('#camera-distance')
const tourButton = document.querySelector('#tour')
const tourText = tourButton.lastElementChild
const buttons = [...document.querySelectorAll('[data-view]')]
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

try {
  start()
} catch (error) {
  console.error(error)
  status.textContent = 'Không thể mở mô hình 3D. Hãy thử một trình duyệt có WebGL 2.'
  for (const button of document.querySelectorAll('button')) button.disabled = true
}

function start() {
  const renderer = new THREE.WebGLRenderer({
    antialias: true, alpha: true, logarithmicDepthBuffer: true, powerPreference: 'high-performance',
  })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7))
  renderer.setClearColor(0x080e1c, 0)
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.13
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true
  host.append(renderer.domElement)
  renderer.domElement.setAttribute('aria-label', 'Ngoại thất của T-HUni Station')
  renderer.domElement.tabIndex = 0

  const scene = new THREE.Scene()
  const room = new RoomEnvironment()
  const pmrem = new THREE.PMREMGenerator(renderer)
  const reflection = pmrem.fromScene(room, .125)
  scene.environment = reflection.texture
  scene.environmentIntensity = .44
  scene.environmentRotation.y = .83
  pmrem.dispose()
  room.dispose()

  const key = new THREE.DirectionalLight(0xffebd6, 4.85)
  key.position.set(-28, 31, 16)
  key.target.position.set(0, 1.7, 0)
  key.castShadow = true
  Object.assign(key.shadow.camera, { left: -17, right: 17, top: 14, bottom: -14, near: 12, far: 70 })
  key.shadow.camera.updateProjectionMatrix()
  key.shadow.mapSize.set(2048, 2048)
  key.shadow.bias = -.00016
  key.shadow.normalBias = .018
  key.shadow.radius = 2.5

  const fill = new THREE.DirectionalLight(0xb8c6d2, 1.30)
  fill.position.set(13, 14, 19)
  const rim = new THREE.DirectionalLight(0xc6dbf1, 1.42)
  rim.position.set(18, 7, -26)
  scene.add(key, key.target, fill, rim, new THREE.HemisphereLight(0xb3bdc9, 0x46454c, .46))

  const station = createStation()
  station.traverse((object) => {
    if (!object.isMesh || !object.material.isMeshStandardMaterial) return
    object.castShadow = true
    object.receiveShadow = true
  })
  scene.add(station, createStars())
  const pulses = createPulses()
  scene.add(...pulses.map(({ line }) => line))
  const deck = createMaintenancePlatform()
  scene.add(deck.group, deck.localLight, deck.localLight.target)
  deck.localLight.visible = false
  buttons.find((button) => button.dataset.view === 'face').disabled = true
  const faceButton = buttons.find((button) => button.dataset.view === 'face')

  const defaultFov = 37
  const camera = new THREE.PerspectiveCamera(defaultFov, 1, .01, 400)
  const controls = new OrbitControls(camera, renderer.domElement)
  controls.enableDamping = true
  controls.dampingFactor = .12
  controls.rotateSpeed = .69
  controls.zoomSpeed = .85
  controls.enablePan = true
  controls.maxDistance = 150
  controls.target.set(0, 1.4, 0)
  const minimumPersonDistance = .00062
  const personFront = new THREE.Vector3(0, 0, 1).applyQuaternion(deck.group.quaternion)
  const markerProjection = new THREE.Vector3()
  const markerOffset = new THREE.Vector3()

  let currentView = 'overview'
  let transition = null
  let itinerary = []
  let frame = 0
  let previousDistance = ''
  let isTour = false
  let faceReady = false
  let sceneReady = false
  let warning = ''

  deck.scannedHead.then(() => {
    faceReady = true
    faceButton.disabled = false
  }).catch((error) => {
    console.error(error)
    warning = 'Không tải được mẫu khuôn mặt.'
    status.textContent = warning
    status.hidden = false
  }).finally(() => {
    tourButton.disabled = false
    if (!sceneReady) return
    render(performance.now())
  })
  tourButton.disabled = true

  function fit(direction, target, distance, fov = defaultFov) {
    const radius = distance * Math.max(.92, 1.40 / camera.aspect)
    return {
      target, position: target.clone().addScaledVector(direction.normalize(), radius),
      nearLimit: Math.min(13, distance * .50), farLimit: Math.max(150, radius * 1.4), fov, title: '',
    }
  }

  function setFieldOfView(fov) {
    if (camera.fov === fov) return
    camera.fov = fov
    camera.updateProjectionMatrix()
  }

  function preset(name) {
    const center = new THREE.Vector3(.37, 1.20, 0)
    switch (name) {
      case 'top': return { ...fit(new THREE.Vector3(0, 1, .00001), center, 75, 17), title: 'Nhìn từ trên' }
      case 'side': return { ...fit(new THREE.Vector3(0, 0, 1), center, 74, 17), title: 'Nhìn ngang' }
      case 'bow': return { ...fit(new THREE.Vector3(-.94, .48, .85), new THREE.Vector3(-5, 2.0, .75), 25), title: 'Mũi & chỉ huy' }
      case 'stern': return { ...fit(new THREE.Vector3(1, .12, .96), new THREE.Vector3(6.4, .9, 0), 25), title: 'Đuôi & động cơ' }
      case 'underside': return { ...fit(new THREE.Vector3(.75, -.76, 1.05), new THREE.Vector3(1, -.05, 0), 36), title: 'Nhìn từ dưới' }
      case 'person': return {
        target: deck.faceTarget, position: camera.position.clone(), nearLimit: minimumPersonDistance,
        farLimit: Math.max(160, camera.position.distanceTo(deck.faceTarget)), fov: camera.fov,
        title: 'Người làm mốc',
      }
      case 'deck': return {
        target: deck.faceTarget, position: deck.deckPosition, nearLimit: minimumPersonDistance,
        farLimit: 160, title: 'Sàn bảo trì',
      }
      case 'face': return {
        target: deck.faceTarget, position: deck.facePosition, nearLimit: .000235, farLimit: .025, title: 'Cận khuôn mặt',
      }
      case 'flank': return {
        target: deck.group.position.clone(), position: deck.group.position.clone().add(new THREE.Vector3(.92, .57, 2.35)),
        nearLimit: .35, farLimit: 44, title: 'Sườn tàu',
      }
      default: return { ...fit(new THREE.Vector3(.19, .22, 1), center, 32), title: 'Toàn cảnh' }
    }
  }

  function limits(shot) {
    controls.minDistance = shot.nearLimit
    controls.maxDistance = shot.farLimit
  }

  function select(name, duration = 950, fromTour = false) {
    if (!fromTour) stopTour()
    if (name === 'face' && !faceReady) return
    currentView = name
    const shot = preset(name)
    const personView = shot.target === deck.faceTarget
    controls.zoomSpeed = personView ? 4.8 : .85
    controls.enablePan = !personView
    const toFov = shot.fov ?? defaultFov
    buttons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.view === name)))
    viewLabel.textContent = shot.title
    if (!duration || reducedMotion.matches) {
      controls.target.copy(shot.target)
      camera.position.copy(shot.position)
      setFieldOfView(toFov)
      limits(shot)
      controls.update()
      transition = null
      return
    }

    controls.minDistance = 0
    controls.maxDistance = Math.max(200, controls.maxDistance, shot.farLimit)
    const fromTarget = controls.target.clone()
    const from = camera.position.clone().sub(fromTarget)
    const to = shot.position.clone().sub(shot.target)
    const fromRadius = from.length()
    const toRadius = to.length()
    const rotation = new THREE.Quaternion().setFromUnitVectors(from.clone().normalize(), to.clone().normalize())
    transition = {
      shot, fromTarget, fromDirection: from.normalize(), rotation, fromRadius, toRadius,
      fromFov: camera.fov, toFov, start: performance.now(), duration,
    }
  }

  function stopTour() {
    isTour = false
    itinerary = []
    tourText.textContent = 'Từ tầm người ra toàn tàu'
    tourButton.classList.remove('is-playing')
  }

  function runTour() {
    if (isTour) {
      stopTour()
      return
    }
    if (reducedMotion.matches) {
      select(currentView === 'deck' ? 'overview' : 'deck', 0)
      return
    }
    isTour = true
    tourText.textContent = 'Dừng hành trình'
    tourButton.classList.add('is-playing')
    select(faceReady ? 'face' : 'deck', 0, true)
    const now = performance.now()
    itinerary = [
      { trigger: now + 1050, name: 'deck', duration: 2200 },
      { trigger: now + 3300, name: 'flank', duration: 2450 },
      { trigger: now + 5780, name: 'overview', duration: 2200 },
      { trigger: now + 8000 },
    ]
  }

  function cancelMotion() {
    if (transition) {
      transition = null
      const shot = preset(currentView)
      controls.minDistance = Math.min(shot.nearLimit, camera.position.distanceTo(controls.target) * .7)
      controls.maxDistance = Math.max(shot.farLimit, camera.position.distanceTo(controls.target))
    }
    if (isTour) stopTour()
  }

  function changeDistance(multiplier) {
    cancelMotion()
    const delta = camera.position.clone().sub(controls.target)
    const radius = THREE.MathUtils.clamp(delta.length() * multiplier,
      controls.minDistance, controls.maxDistance)
    camera.position.copy(controls.target).addScaledVector(delta.normalize(), radius)
    controls.update()
  }

  function focusPerson() {
    if (currentView !== 'person') select('person', 0)
  }

  personMarker.addEventListener('click', () => {
    focusPerson()
    renderer.domElement.focus({ preventScroll: true })
  })
  personMarker.addEventListener('wheel', (event) => {
    if (!event.deltaY) return
    event.preventDefault()
    const scroll = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 120 : 1)
    if (scroll < 0) focusPerson()
    changeDistance(Math.exp(THREE.MathUtils.clamp(scroll / 320, -.65, .65)))
  }, { passive: false })

  buttons.forEach((button) => button.addEventListener('click', () => select(button.dataset.view)))
  tourButton.addEventListener('click', runTour)
  controls.addEventListener('start', cancelMotion)
  document.querySelector('#zoom-in').addEventListener('click', () => changeDistance(.76))
  document.querySelector('#zoom-out').addEventListener('click', () => changeDistance(1.31))
  const fullscreen = document.querySelector('#fullscreen')
  fullscreen.hidden = !document.fullscreenEnabled
  fullscreen.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await viewer.requestFullscreen()
    } catch (error) {
      console.warn(error)
    }
  })
  document.addEventListener('fullscreenchange', () => {
    const label = document.fullscreenElement ? 'Thoát toàn màn hình' : 'Toàn màn hình'
    fullscreen.setAttribute('aria-label', label)
    fullscreen.title = label
  })

  renderer.domElement.addEventListener('keydown', (event) => {
    const deltas = { ArrowLeft: [.12, 0], ArrowRight: [-.12, 0], ArrowUp: [0, -.10], ArrowDown: [0, .10] }
    if (event.key === '+' || event.key === '=') {
      event.preventDefault()
      changeDistance(.76)
    } else if (event.key === '-') {
      event.preventDefault()
      changeDistance(1.31)
    } else if (deltas[event.key]) {
      event.preventDefault()
      cancelMotion()
      const [azimuth, elevation] = deltas[event.key]
      const orbit = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target))
      orbit.theta += azimuth
      orbit.phi = THREE.MathUtils.clamp(orbit.phi + elevation, .001, Math.PI - .001)
      camera.position.setFromSpherical(orbit).add(controls.target)
      controls.update()
    }
  })

  const observer = new ResizeObserver(() => keepSize())
  observer.observe(host)
  function keepSize(initial = false) {
    const width = Math.max(host.clientWidth, 1)
    const height = Math.max(host.clientHeight, 1)
    camera.aspect = width / height
    renderer.setSize(width, height, false)
    camera.updateProjectionMatrix()
    if (initial) select('overview', 0)
  }
  keepSize(true)

  const temp = new THREE.Vector3()
  const q = new THREE.Quaternion()
  function positionPersonMarker() {
    if (transition || isTour || ['person', 'deck', 'face'].includes(currentView)) {
      personMarker.hidden = true
      return
    }
    markerOffset.copy(camera.position).sub(deck.faceTarget)
    const closeToDeck = markerOffset.lengthSq() < .0064
    markerOffset.normalize()
    if (closeToDeck || markerOffset.y < -.08 || markerOffset.dot(personFront) < .24) {
      personMarker.hidden = true
      return
    }
    camera.updateMatrixWorld()
    markerProjection.copy(deck.faceTarget).project(camera)
    const inFrame = Math.abs(markerProjection.x) < .82
      && Math.abs(markerProjection.y) < .83 && Math.abs(markerProjection.z) < 1
    personMarker.hidden = !inFrame
    if (!inFrame) return
    const left = (markerProjection.x * .5 + .5) * host.clientWidth
    const top = (-markerProjection.y * .5 + .5) * host.clientHeight
    const opensLeft = left > host.clientWidth * .66
    personMarker.classList.toggle('opens-left', opensLeft)
    const offset = opensLeft ? 'translate(calc(-100% + 15px), -50%)' : 'translate(-15px, -50%)'
    personMarker.style.transform = 'translate(' + left + 'px,' + top + 'px) ' + offset
  }

  function render(now) {
    if (itinerary[0]?.trigger <= now) {
      const next = itinerary.shift()
      if (next.name) select(next.name, next.duration, true)
      else stopTour()
    }
    if (transition) {
      const { shot, fromTarget, fromDirection, rotation, fromRadius, toRadius,
        fromFov, toFov, start: began, duration } = transition
      const t = Math.min((now - began) / duration, 1)
      const blend = THREE.MathUtils.smoothstep(t, 0, 1)
      const radius = Math.exp(THREE.MathUtils.lerp(Math.log(fromRadius), Math.log(toRadius), blend))
      q.identity().slerp(rotation, blend)
      temp.copy(fromDirection).applyQuaternion(q).multiplyScalar(radius)
      controls.target.copy(fromTarget).lerp(shot.target, blend)
      camera.position.copy(controls.target).add(temp)
      setFieldOfView(THREE.MathUtils.lerp(fromFov, toFov, blend))
      if (t >= 1) {
        limits(shot)
        transition = null
      }
    }
    controls.update()
    const radius = camera.position.distanceTo(controls.target)
    const nearPlane = THREE.MathUtils.clamp(radius * .002, .000015, .12)
    if (camera.near !== nearPlane) {
      camera.near = nearPlane
      camera.updateProjectionMatrix()
    }
    const distanceFromDeck = camera.position.distanceTo(deck.group.position)
    deck.group.visible = distanceFromDeck < 1.6
    deck.localLight.visible = distanceFromDeck < .11
    for (const { line, offset } of pulses) {
      const beam = reducedMotion.matches ? 0 : Math.pow(Math.max(0, Math.sin(now * .0024 + offset)), 17)
      line.visible = radius > .4 && beam > .08
      line.material.opacity = beam * .57
    }
    const text = radius >= 1
      ? radius.toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + ' km'
      : (radius * 1000).toLocaleString('vi-VN', { maximumFractionDigits: 2 }) + ' m'
    if (text !== previousDistance) {
      distanceLabel.textContent = text
      previousDistance = text
    }
    positionPersonMarker()
    renderer.render(scene, camera)
  }

  renderer.domElement.addEventListener('webglcontextlost', (event) => {
    event.preventDefault()
    cancelAnimationFrame(frame)
    status.textContent = 'Kết nối đồ họa bị gián đoạn. Đang chờ trình duyệt khôi phục…'
    status.hidden = false
  })
  renderer.domElement.addEventListener('webglcontextrestored', () => {
    renderer.shadowMap.needsUpdate = true
    status.textContent = warning
    status.hidden = !warning
    frame = requestAnimationFrame(tick)
  })
  function tick(now) {
    render(now)
    if (!sceneReady) {
      sceneReady = true
      status.hidden = !warning
    }
    frame = requestAnimationFrame(tick)
  }
  frame = requestAnimationFrame(tick)
}

function createStars() {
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

function createPulses() {
  const emitters = [[-8.7, .34, 1.1], [-8.59, Math.PI - .34, 3.3], [.3, -.36, .5]]
  return emitters.map(([x, angle, offset]) => {
    const frame = hullFrame(x, angle)
    const origin = frame.position.clone().addScaledVector(frame.normal, .13)
    const endpoint = origin.clone().addScaledVector(frame.normal, 4.5)
    endpoint.x -= 3.1
    endpoint.y += .38
    const geometry = new THREE.BufferGeometry().setFromPoints([origin, endpoint])
    const material = new THREE.LineBasicMaterial({
      color: 0x94d9ff, transparent: true, depthWrite: false, opacity: 0,
    })
    return { line: new THREE.Line(geometry, material), offset }
  })
}
