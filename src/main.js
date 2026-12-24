import { createDetail } from './core/detail.js'
import { createPlayer } from './cinematic/player.js'
import { createPort, portClock } from './operations/port.js'
import { plant, powerLimit, readout } from './engineering/plant.js'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { createRenderer, addLighting, createStars } from './lighting/exterior.js'
import { createPresets, defaultFov, minimumPersonDistance } from './cinematic/presets.js'
import { createStation, dockFrame } from './hull.js'
import { createMaintenancePlatform } from './maintenance.js'
import { burn } from './propulsion.js'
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
  const renderer = createRenderer()
  host.append(renderer.domElement)
  renderer.domElement.setAttribute('aria-label', 'Ngoại thất của T-HUni Station')
  renderer.domElement.tabIndex = 0

  const scene = new THREE.Scene()
  const lighting = addLighting(scene, renderer)
  for (const side of [1,-1]) lighting.addBay(dockFrame(side))

  const { station, setDrive } = createStation()
  station.traverse((object) => {
    if (!object.isMesh || !object.material.isMeshStandardMaterial) return
    object.castShadow = true
    object.receiveShadow = true
  })
  const detail = createDetail(station)
  scene.add(station, createStars())
  const deck = createMaintenancePlatform()
  scene.add(deck.group, deck.localLight, deck.localLight.target)
  deck.localLight.visible = false
  buttons.find((button) => button.dataset.view === 'face').disabled = true
  const faceButton = buttons.find((button) => button.dataset.view === 'face')

  const camera = new THREE.PerspectiveCamera(defaultFov, 1, .01, 400)
  const controls = new OrbitControls(camera, renderer.domElement)
  controls.enableDamping = true
  controls.dampingFactor = .12
  controls.rotateSpeed = .69
  controls.zoomSpeed = .85
  controls.enablePan = true
  controls.maxDistance = 150
  controls.target.set(0, 1.4, 0)
  const preset = createPresets(camera, deck)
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
  let dirty = true
  let lastTime = 0
  let manualCamera = false
  const byId = id => document.getElementById(id)
  const quality = byId('quality')
  quality.onchange = () => {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,quality.value==='economy'?1:1.7))
    dirty = true
  }
  function relight() {
    lighting.apply(byId('light').value, byId('lite').checked, byId('clay').checked, station)
    dirty = true
  }
  for (const id of ['light','lite','clay']) byId(id).onchange = relight
  relight()
  const port = createPort()
  scene.add(port.group)
  let running = false, clock = 0
  function updatePort(t) {
    const blocked = byId('blocked').checked
    clock = t
    byId('clock').value = t
    const phase = port.display(t,blocked)
    byId('phase').textContent = t.toFixed(1)+' s · '+(blocked && t === 5 ? 'Tuyến bận' : phase)
    dirty = true
  }
  function traffic(play) {
    running = play
    byId('traffic').textContent = running ? 'Dừng' : 'Chạy'
  }
  byId('traffic').onclick = () => traffic(!running)
  byId('rewind').onclick = () => { traffic(false); updatePort(0) }
  byId('clock').oninput = e => { traffic(false); updatePort(e.target.valueAsNumber) }
  byId('blocked').onchange = () => updatePort(clock)
  updatePort(0)
  const orbit = document.querySelector('#orbit')
  const pin = document.querySelector('#pin')
  const throttle = document.querySelector('#power')
  let drive = plant(.42)
  const dynamic = byId('dynamic')
  for (let i=0; i<8; i++) byId('failure').add(new Option('Tắt cụm '+(i+1), i))
  let plantSnapshot
  function simulate(dt) {
    const target = throttle.valueAsNumber / 100
    const fault = byId('overheat').checked
    const supply = byId('shortage').checked ? .6e12 : undefined
    const offline = Number(byId('failure').value)
    if (!dynamic.checked) drive = plant(fault ? 0 : Math.min(powerLimit(offline,supply),target))
    const state = drive(dynamic.checked ? dt : 1/30, target, {
      offline, supply, fault,
    })
    plantSnapshot={levels:state.levels.slice(),hot:state.cutoff,temperature:state.temperature}
    setDrive(state.levels)
    byId('plant').textContent = readout(state, dynamic.checked)
    dirty = true
  }
  for (const id of ['dynamic','failure','shortage','overheat']) byId(id).onchange = () => simulate(0)
  byId('reset-drive').onclick = () => {
    drive = plant()
    dynamic.checked = true
    simulate(0)
  }
  function applyPower() {
    const power = throttle.valueAsNumber / 100
    simulate(0)
    const { deltaV } = burn(power, 3600)
    document.querySelector('#percent').textContent = throttle.value + '%'
    document.querySelector('#delta').textContent = (1000 * deltaV).toLocaleString('vi-VN',
      { maximumFractionDigits: 2, minimumFractionDigits: 2 }) + ' mm/s'
    dirty = true
  }
  throttle.addEventListener('input', applyPower)
  applyPower()
  function setOrbit(active) {
    controls.autoRotate = active
    controls.autoRotateSpeed = .48
    orbit.classList.toggle('is-playing', active)
    orbit.setAttribute('aria-pressed', String(active))
    orbit.lastElementChild.textContent = active ? 'Dừng bay' : 'Bay quanh tàu'
    dirty = true
  }
  orbit.addEventListener('click', () => {
    if (!controls.autoRotate) {
      select('overview', 0)
      manualCamera = true
    }
    setOrbit(!controls.autoRotate)
  })
  pin.addEventListener('click', () => {
    const active = pin.getAttribute('aria-pressed') !== 'true'
    pin.setAttribute('aria-pressed', String(active))
    pin.textContent = active ? 'Ẩn mốc người trên tàu' : 'Hiện mốc người trên tàu'
    if (active) select('overview', 0)
    dirty = true
  })
  const film = createPlayer({
    viewer,host,deck,camera,controls,lighting,setDrive,port,
    invalidate() { dirty = true },
    enter() {
      stopTour()
      setOrbit(false)
      transition = null
      manualCamera = true
      controls.enableDamping = false
      controls.update()
      controls.enableDamping = true
      buttons.forEach(btn => btn.setAttribute('aria-pressed','false'))
    },
    leave() {
      simulate(0)
      updatePort(clock)
      controls.minDistance = .000235
      controls.maxDistance = 160
      controls.enablePan = true
      controls.zoomSpeed = .85
      viewLabel.textContent = 'Camera tự do'
      currentView = 'free'
      dirty = true
    },
  })
  for (const id of ['power','dynamic','failure','shortage','overheat','reset-drive','clock','traffic','rewind','blocked']) {
    for (const type of ['click','input','change']) byId(id).addEventListener(type,film.exit,true)
  }
  document.querySelector('#capture').addEventListener('click', () => {
    // Compose an opaque still before the WebGL drawing buffer is released.
    const name = film.active ? film.label() : currentView
    if (film.active) film.pause()
    const canvas = document.createElement('canvas')
    const source = renderer.domElement
    canvas.width = source.width
    canvas.height = source.height
    const context = canvas.getContext('2d')
    context.fillStyle = '#0b0c10'
    context.fillRect(0, 0, canvas.width, canvas.height)
    const samples = film.active && byId('lens').checked ? 8 : 1
    const layer = document.createElement('canvas')
    layer.width = canvas.width
    layer.height = canvas.height
    const opaque = layer.getContext('2d')
    opaque.fillStyle = '#0b0c10'
    for (let i=0; i<samples; i++) {
      if (film.active) render(performance.now(),i,samples)
      else renderer.render(scene, camera)
      opaque.fillRect(0,0,layer.width,layer.height)
      opaque.drawImage(source,0,0)
      context.globalAlpha = 1/(i+1)
      context.drawImage(layer,0,0)
    }
    if (samples>1) render(performance.now())
    canvas.toBlob(blob => {
      if (!blob) return
      const link = document.createElement('a')
      link.download = 'T-HUni-' + name + '.png'
      link.href = URL.createObjectURL(blob)
      link.click()
      setTimeout(() => URL.revokeObjectURL(link.href), 30000)
    })
  })
  controls.addEventListener('change', () => { dirty = true })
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

  function setFieldOfView(fov) {
    if (camera.fov === fov) return
    camera.fov = fov
    camera.updateProjectionMatrix()
  }

  function limits(shot) {
    controls.minDistance = shot.nearLimit
    controls.maxDistance = shot.farLimit
  }

  function select(name, duration = 950, fromTour = false) {
    film.exit()
    if (!fromTour) stopTour()
    if (name === 'face' && !faceReady) return
    if (controls.autoRotate) {
      // Consume residual damping before positioning the camera at metre scale.
      controls.autoRotate = false
      controls.enableDamping = false
      controls.update()
      controls.enableDamping = true
    }
    setOrbit(false)
    manualCamera = name === 'person'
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
    film.exit()
    setOrbit(false)
    manualCamera = true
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
    dirty = true
    camera.aspect = width / height
    renderer.setSize(width, height, false)
    camera.updateProjectionMatrix()
    if (initial || (!manualCamera && !transition && !isTour)) select(currentView, 0)
  }
  keepSize(true)

  const temp = new THREE.Vector3()
  const q = new THREE.Quaternion()
  function positionPersonMarker() {
    if (film.active || pin.getAttribute('aria-pressed') !== 'true' || transition || isTour || ['person', 'deck', 'face'].includes(currentView)) {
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

  function render(now,sample=0,samples=1) {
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
    if (!film.active) controls.update(Math.max(0, Math.min((now - lastTime) / 1000, .15)))
    else film.apply()
    const radius = camera.position.distanceTo(controls.target)
    const farPlane = Math.max(400, radius + 220)
    const nearPlane = THREE.MathUtils.clamp(radius * .002, .000015, .12)
    if (camera.near !== nearPlane || camera.far !== farPlane) {
      camera.far = farPlane
      camera.near = nearPlane
      camera.updateProjectionMatrix()
    }
    if (samples>1) film.apply(sample,samples)
    const distanceFromDeck = camera.position.distanceTo(deck.group.position)
    // At a paused film frame the plate must never depend on seek direction.
    // Preserve the 6–7 km hysteresis only during manual exploration.
    if (film.active ? distanceFromDeck <= 7 : distanceFromDeck < 6) port.signage()
    else if (distanceFromDeck > 7 && (film.active || quality.value!=='full')) port.releaseSignage()
    if (deck.group.visible && distanceFromDeck >= 1.6) {
      // Keep small decoded sources for the existing synchronous face preset.
      // A later render uploads them again, without another network request.
      deck.group.traverse(({material})=>{
        material?.map?.dispose()
        material?.normalMap?.dispose()
      })
    }
    deck.group.visible = distanceFromDeck < 1.6
    deck.localLight.visible = distanceFromDeck < .11
    const text = radius >= 1
      ? radius.toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + ' km'
      : (radius * 1000).toLocaleString('vi-VN', { maximumFractionDigits: 2 }) + ' m'
    if (text !== previousDistance) {
      distanceLabel.textContent = text
      previousDistance = text
    }
    positionPersonMarker()
    const shadowPass = renderer.shadowMap.enabled && renderer.shadowMap.needsUpdate
    const level = detail.update(camera,renderer.domElement.height,radius,quality.value,shadowPass,film.active)
    const label = quality.value==='full' ? 'Hình học gốc' : 'LOD '+level+' / 6 · 0 là gần nhất'
    if (byId('detail-level').textContent!==label) byId('detail-level').textContent = label
    renderer.render(scene, camera)
    if (shadowPass && quality.value!=='full') dirty = true
  }

  renderer.domElement.addEventListener('webglcontextlost', (event) => {
    event.preventDefault()
    cancelAnimationFrame(frame)
    status.textContent = 'Kết nối đồ họa bị gián đoạn. Đang chờ trình duyệt khôi phục…'
    status.hidden = false
  })
  renderer.domElement.addEventListener('webglcontextrestored', () => {
    dirty = true
    renderer.shadowMap.needsUpdate = true
    status.textContent = warning
    status.hidden = !warning
    frame = requestAnimationFrame(tick)
  })
  // Freeze the existing viewer in place. No reconstruction of the scene or
  // writes to its camera, plant, film or port from the 2D application.
  const mapButton = byId('open-interior')
  const walkButton=byId('open-walk')
  let opener=mapButton
  walkButton.hidden=mapButton.hidden = new URLSearchParams(location.search).get('interior')==='0'
  let suspendedAt = null, atlas
  const panel = document.createElement('dialog')
  panel.id = 'interior-map'
  panel.setAttribute('aria-label','Nội thất Mk.III')
  document.body.append(panel)
  panel.addEventListener('keydown',e=>e.stopPropagation())
  const layer = document.createElement('div')
  panel.append(layer)
  function resumeViewer(){
    if(panel.open||suspendedAt===null)return
    const now=performance.now(), gap=now-suspendedAt
    if(transition)transition.start+=gap
    itinerary.forEach(item=>{item.trigger+=gap})
    lastTime=now
    film.rebase(now)
    suspendedAt=null
    atlas?.suspend()
    opener.focus({preventScroll:true})
  }
  panel.addEventListener('close',resumeViewer)
  walkButton.onclick=mapButton.onclick=async(event)=>{
    if(panel.open)return
    // Native focus restoration can precede the queued close event.
    resumeViewer()
    opener=event.currentTarget
    suspendedAt=performance.now()
    panel.showModal()
    if(!atlas)layer.textContent='Đang mở bản đồ…'
    try {
      if(!atlas){
        const {mount}=await import('./interior/view.js')
        if(!panel.open || atlas)return
        atlas=mount(layer,()=>panel.close(),()=>import('./interior/walk/viewer.js'))
      }
      atlas.refresh({power:throttle.valueAsNumber,...plantSnapshot,
        offline:Number(byId('failure').value),busy:byId('blocked').checked&&clock===5,
        film:film.active,clock,economy:quality.value==='economy'})
      if(opener===walkButton)atlas.explore('F01-L02-R01')
    } catch(error) {
      console.error(error)
      atlas=null
      layer.replaceChildren()
      const back=document.createElement('button')
      back.textContent='Không tải được bản đồ · Quay về Mk.II'
      back.onclick=()=>panel.close()
      layer.append(back)
    }
  }
  function tick(now) {
    if(suspendedAt!==null){frame=requestAnimationFrame(tick);return}
    film.tick(now)
    if (!film.active && running) updatePort(portClock(clock, Math.max(0,(now-lastTime)/1000), byId('blocked').checked))
    if (!film.active && dynamic.checked) simulate(Math.max(0,(now-lastTime)/1000))
    if (dirty || transition || isTour || controls.autoRotate) {
      dirty = false
      render(now)
    }
    lastTime = now
    if (!sceneReady) {
      sceneReady = true
      status.hidden = !warning
    }
    frame = requestAnimationFrame(tick)
  }
  frame = requestAnimationFrame(tick)
}
