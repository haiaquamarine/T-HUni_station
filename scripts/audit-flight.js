import { Box3, Matrix4, Vector3, DoubleSide, Raycaster } from 'three'
import { nozzleOffsets } from '../src/engineering/layout.js'
import { createStation, driveMounts } from '../src/hull.js'
import { createDeckLayout } from '../src/maintenance.js'
import { cuts, duration, fps, sequence } from '../src/cinematic/sequence.js'
import { measureStation } from './station-metrics.js'
import { createPort, portState } from '../src/operations/port.js'
import { writeFileSync, mkdirSync } from 'node:fs'

let station
measureStation(()=>{
  const shell = createStation()
  station = shell.station
  return shell
})
const zones = {}
const regions = []
const matrix = new Matrix4(), point = new Vector3()
station.updateMatrixWorld()
station.traverse(mesh=>{
  if (!mesh.isMesh) return
  const geo = mesh.geometry
  mesh.material.side = DoubleSide
  geo.computeBoundingBox()
  const count = mesh.isInstancedMesh ? mesh.count : 1
  const bounds = new Box3()
  for (let i=0;i<count;i++) {
    if (mesh.isInstancedMesh) mesh.getMatrixAt(i,matrix)
    else matrix.copy(mesh.matrixWorld)
    const box = geo.boundingBox.clone().applyMatrix4(matrix)
    bounds.union(box)
    box.getCenter(point)
    const {x,y,z} = point
    const id = !mesh.isInstancedMesh ? 'shared' : x < -8 ? 'bow' : x > 8 ? 'stern' :
      Math.abs(x-3.49)<1.6 && y<0 && Math.abs(z)>5.8 ? 'bays' :
        y<0 ? 'keel' : 'dorsal'
    const row = zones[id] ??= {triangles:0,materials:new Set(),batches:new Set()}
    row.triangles += (geo.index?.count ?? geo.attributes.position.count)/3
    row.materials.add(mesh.material)
    row.batches.add(mesh)
  }
  regions.push({mesh,bounds})
})
for (const zone of Object.values(zones)) {
  zone.batches = zone.batches.size
  zone.materials = zone.materials.size
}

const deck = createDeckLayout()
const pose = sequence(deck)
const trace = new Raycaster()
let previous
const shots = cuts.map(({title,start})=>({title,start,peakKmPerSec:0,minFocusM:Infinity,intersections:[]}))
const path = new Box3()
const landing = deck.group.matrixWorld.clone().invert()
let minShuttleMetres = Infinity
for (let f=0;f<=fps*duration;f++) {
  const now = pose(f/fps)
  const row = shots[now.shot.index]
  row.minFocusM = Math.min(row.minFocusM,now.focus*1000)
  const motion = portState(now.portTime)
  const shuttle = new Vector3(160,motion.y+.3+8,motion.z-961)
  minShuttleMetres = Math.min(minShuttleMetres,now.position.clone().applyMatrix4(landing).distanceTo(shuttle))
  if (previous?.shot===now.shot) {
    const step = now.position.clone().sub(previous.position)
    row.peakKmPerSec = Math.max(row.peakKmPerSec,step.length()*fps)
    path.setFromPoints([previous.position,now.position])
    trace.set(previous.position,step.clone().normalize())
    trace.far = step.length()
    for (const {mesh,bounds} of regions) {
      if (!path.intersectsBox(bounds)) continue
      if (trace.intersectObject(mesh,false).length) row.intersections.push(f)
    }
  }
  previous = now
}
const port = createPort()
let portTriangles = 0
port.group.traverse(m=>{
  if (m.isMesh) portTriangles += (m.geometry.index?.count ?? m.geometry.attributes.position.count)*m.count/3
})
// Five parallel rays per bell sample the core, not a diverging plume.
const exhaust = {rays:0,blocked:[]}
for (const [cluster,mount] of driveMounts().entries()) {
  for (const z of nozzleOffsets) {
    for (const [dy,dz] of [[0,0],[.14,0],[-.14,0],[0,.14],[0,-.14]]) {
      const origin = new Vector3(.79,dy,z+dz).multiplyScalar(mount.size)
        .applyQuaternion(mount.quaternion).add(mount.position)
      const beam = new Raycaster(origin,mount.aft,0,6)
      const hit = beam.intersectObjects(regions.map(r=>r.mesh),false)[0]
      exhaust.rays++
      if (hit) exhaust.blocked.push({cluster,z,dy,dz,distance:hit.distance})
    }
  }
}
const report = {zones,portTriangles,minShuttleMetres,exhaust,shots,districts:station.userData.districts}
mkdirSync('artifacts',{recursive:true})
writeFileSync('artifacts/flight.json',JSON.stringify(report,null,2)+'\n')
console.table(shots)
console.log({portTriangles,minShuttleMetres})
if (exhaust.blocked.length || shots.some(s=>s.intersections.length) || minShuttleMetres < 35) process.exitCode=1
