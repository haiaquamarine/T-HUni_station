import {
  Box3, BoxGeometry, CylinderGeometry, DynamicDrawUsage, Frustum, InstancedMesh,
  Matrix4, SphereGeometry, TorusGeometry,
} from 'three'

// Effective kilometres at 1080 vertical pixels and 37° vertical FOV.
// The same object on a narrower lens therefore retains detail farther away.
export const boundaries = [.01,.1,1,5,20,100]
const reference = 540 / Math.tan(37*Math.PI/360)
const errorPx = [.08,.12,.19,.27,.38,.52,.68]
export function band(distance,previous = -1) {
  let level = Math.max(previous,0)
  const margin = previous<0 ? 0 : .12
  while (level < 6 && distance >= boundaries[level]*(1+margin)) level++
  while (level > 0 && distance < boundaries[level-1]*(1-margin)) level--
  return level
}

export function projectionScale(height, fov) {
  return height/(2*Math.tan(fov*Math.PI/360))
}

// The last factor bounds silhouette displacement as a fraction of radius.
// Preserve nozzle bores, hemisphere cuts and torus orientation.
function proxy(g) {
  const p = g.parameters
  if (g.type==='RoundedBoxGeometry') return [new BoxGeometry(),.12]
  if (g.type==='CylinderGeometry') {
    const n = p.radialSegments>16 ? 14 : 6
    return [new CylinderGeometry(p.radiusTop,p.radiusBottom,p.height,n,1,p.openEnded),1-Math.cos(Math.PI/n)]
  }
  if (g.type==='TorusGeometry')
    return [new TorusGeometry(p.radius,p.tube,5,14).rotateX(Math.PI/2),.06]
  if (g.type==='SphereGeometry')
    return [new SphereGeometry(p.radius,14,6,p.phiStart,p.phiLength,p.thetaStart,p.thetaLength),.08]
  return [null,0]
}

// Spatial bins keep the original material batches. Compact just the visible
// transforms into two reusable buffers per batch, not one draw per cell.
function partition(mesh,station) {
  const original = mesh.instanceMatrix.array.slice()
  const [geometry,error] = proxy(mesh.geometry)
  const small = geometry && new InstancedMesh(geometry,mesh.material,mesh.count)
  if (small) {
    small.frustumCulled = false
    small.visible = false
    small.receiveShadow = mesh.receiveShadow
    small.castShadow = mesh.castShadow
    small.instanceMatrix.setUsage(DynamicDrawUsage)
    station.add(small)
  }
  mesh.instanceMatrix.setUsage(DynamicDrawUsage)
  if (!mesh.boundingSphere) mesh.computeBoundingSphere()
  if (!mesh.geometry.boundingSphere) mesh.geometry.computeBoundingSphere()
  const cells = new Map(), matrix = new Matrix4()
  for (let i=0;i<mesh.count;i++) {
    mesh.getMatrixAt(i,matrix)
    const sphere = mesh.geometry.boundingSphere.clone().applyMatrix4(matrix)
    const key = sphere.center.toArray().map(x=>Math.floor(x/2)).join(',')
    if (!cells.has(key)) cells.set(key,{bounds:new Box3(),items:[]})
    const cell = cells.get(key)
    cell.bounds.expandByPoint(sphere.center.clone().addScalar(sphere.radius))
    cell.bounds.expandByPoint(sphere.center.clone().subScalar(sphere.radius))
    cell.items.push({sphere,offset:i*16,state:0})
  }
  return {mesh,small,error,original,cells:[...cells.values()],light:mesh.material.isMeshBasicMaterial}
}

export function createDetail(station) {
  const batches = station.children.filter(m=>m.isInstancedMesh).map(m=>partition(m,station))
  const frustum = new Frustum(), projection = new Matrix4()
  let last = -1, previous = 'full'
  function restore() {
    for (const {mesh,small,original} of batches) {
      mesh.visible = true
      mesh.count = original.length/16
      mesh.instanceMatrix.array.set(original)
      mesh.instanceMatrix.needsUpdate = true
      if (small) small.visible = false
    }
  }
  function update(camera,height,radius,mode,refreshShadow=false,seek=false) {
    const pixels = projectionScale(height,camera.fov)
    const reset = previous!==mode || seek
    last = band(radius*reference/pixels,reset?-1:last)
    if (mode==='full' || refreshShadow) {
      if (previous!=='full') restore()
      previous = 'full'
      return last
    }
    previous = mode
    const tolerance = mode==='auto' ? errorPx[last] : mode==='economy' ? 1.05 : .3
    camera.updateMatrixWorld()
    const view = camera.matrixWorldInverse.elements
    frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    for (const {mesh,small,original,error,cells,light} of batches) {
      mesh.count = 0
      if (small) small.count = 0
      for (const cell of cells) {
        if (!frustum.intersectsBox(cell.bounds)) continue
        for (const item of cell.items) {
          const {sphere,offset} = item
          if (!frustum.intersectsSphere(sphere)) continue
          const {x,y,z} = sphere.center
          const depth = -(x*view[2]+y*view[6]+z*view[10]+view[14])-sphere.radius
          const projected = pixels*sphere.radius/Math.max(camera.near,depth)
          const prev = reset ? 0 : item.state
          if (!light && projected*2 < tolerance*(prev===2?1.14:.86)) {
            item.state = 2
            continue
          }
          const coarse = small && error*projected < tolerance*(prev===1?1.12:.88)
          item.state = coarse?1:0
          const target = coarse ? small : mesh
          const to = 16*target.count++
          for (let k=0;k<16;k++) target.instanceMatrix.array[to+k] = original[offset+k]
        }
      }
      for (const obj of [mesh,small]) if (obj) {
        obj.visible = obj.count>0
        if (!obj.visible) continue
        obj.instanceMatrix.clearUpdateRanges()
        obj.instanceMatrix.addUpdateRange(0,obj.count*16)
        obj.instanceMatrix.needsUpdate = true
      }
    }
    return last
  }
  return {update,restore}
}
