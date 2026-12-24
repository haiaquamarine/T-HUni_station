import { Vector3, MathUtils } from 'three'
import { sequence, duration, cuts, fps } from './sequence.js'

export function createPlayer({viewer,host,deck,camera,controls,lighting,setDrive,port,enter,leave,invalidate}) {
  const $ = id => document.getElementById(id)
  const pose = sequence(deck)
  let active = false, playing = false, time = 0, last = 0
  const frames = duration*fps
  const frame = () => Math.min(frames,Math.round(time*fps))
  const label = () => 'mk2-'+String(frame()).padStart(5,'0')
  for (const cut of cuts) $('shot').add(new Option(cut.title,cut.start))
  function fit() {
    if (!active) return
    const ratio = Number($('ratio').value)
    const w = Math.min(viewer.clientWidth, viewer.clientHeight*ratio)
    const h = w/ratio
    host.style.inset = (viewer.clientHeight-h)/2+'px '+(viewer.clientWidth-w)/2+'px'
  }
  new ResizeObserver(fit).observe(viewer)
  function play(on) {
    last = performance.now()
    playing = on
    $('play').textContent = playing ? 'Tạm dừng' : 'Phát'
  }
  function seek(t) {
    if (!active) {
      enter()
      active = true
      viewer.classList.add('framed')
      fit()
    }
    play(false)
    time = MathUtils.clamp(t,0,duration)
    $('timeline').value = frame()
    invalidate()
  }
  function clean(hide) {
    viewer.classList.toggle('clean',hide)
    $('restore').hidden = !hide
  }
  function exit() {
    if (!active) return
    active = false
    play(false)
    clean(false)
    viewer.classList.remove('framed')
    host.style.removeProperty('inset')
    lighting.expose()
    leave()
  }
  function tick(now) {
    if (!playing) return
    time = Math.min(duration,time+Math.max(0,now-last)/1000)
    last = now
    if (time===duration) play(false)
    invalidate()
  }
  function apply(sample=0,count=1) {
    const t = frame()/fps
    const p = pose(t)
    const fraction = (sample+.5)/count
    // Half-frame shutter. Keep both sides of a hard cut isolated.
    const motion = count>1 ? pose(t+(fraction-.5)/fps*.5) : p
    const shot = motion.shot===p.shot ? motion : p
    camera.position.copy(shot.position)
    camera.up.copy(shot.up)
    controls.target.copy(shot.target)
    camera.fov=shot.fov
    camera.updateProjectionMatrix()
    camera.lookAt(shot.target)
    if (count>1) {
      const angle = sample*2.399963
      const aperture = Math.min(.000032,shot.focus*.018)*Math.sqrt(fraction)
      const offset = new Vector3(Math.cos(angle),Math.sin(angle),0)
        .applyQuaternion(camera.quaternion).multiplyScalar(aperture)
      camera.position.add(offset)
      // Shift projection to keep the focal plane fixed for off-axis lens samples.
      const f = camera.projectionMatrix.elements[5]
      const matrix = camera.projectionMatrix
      matrix.elements[8] -= Math.cos(angle)*aperture*f/(shot.focus*camera.aspect)
      matrix.elements[9] -= Math.sin(angle)*aperture*f/shot.focus
      camera.projectionMatrixInverse.copy(matrix).invert()
    }
    port.display(shot.portTime)
    setDrive(shot.drive)
    lighting.expose(shot.exposure)
    $('timeline').value = frame()
    $('shot').value = p.shot.start
    $('timecode').textContent = t.toFixed(2)+' / 230 s · #'+frame()
    $('active-view').textContent = p.shot.title
  }
  $('play').onclick = () => {
    if (!active || time===duration) seek(time===duration ? 0 : time)
    play(!playing)
  }
  $('shot').onchange = e => seek(Number(e.target.value))
  $('timeline').oninput = e => seek(e.target.valueAsNumber/fps)
  $('prev').onclick = () => seek((frame()-1)/fps)
  $('next').onclick = () => seek((frame()+1)/fps)
  $('first').onclick = () => seek(0)
  $('exit').onclick = exit
  $('ratio').onchange = () => { seek(time); fit() }
  $('hide').onclick = () => { if (!active) seek(time); clean(true) }
  $('restore').onclick = () => clean(false)
  document.addEventListener('keydown',e => {
    if (e.key==='Escape') clean(false)
    if (e.code==='Space' && viewer.classList.contains('clean')) {
      e.preventDefault()
      play(!playing)
    }
  })
  return { rebase(now){last=now}, get active(){return active}, apply, tick, exit, label, pause:()=>play(false) }
}
