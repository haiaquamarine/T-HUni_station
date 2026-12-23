import { Box3, Matrix4, Vector3 } from 'three'
import { measureStation } from '../station-metrics.js'
import { createStation } from '../../src/hull.js'

// Contact points, not the rotated corners of bounding boxes used in culling.
export function exactMetres() {
  let root
  measureStation(()=>{
    const result=createStation()
    root=result.station
    return result
  })
  const bounds=new Box3(), matrix=new Matrix4(), point=new Vector3()
  root.updateMatrixWorld(true)
  root.traverse(m=>{
    if (!m.isMesh) return
    const vertices=m.geometry.attributes.position
    for(let i=0;i<(m.isInstancedMesh?m.count:1);i++) {
      if(m.isInstancedMesh) m.getMatrixAt(i,matrix)
      else matrix.identity()
      matrix.premultiply(m.matrixWorld)
      for(let k=0;k<vertices.count;k++)
        bounds.expandByPoint(point.fromBufferAttribute(vertices,k).applyMatrix4(matrix))
    }
  })
  return bounds.getSize(point).multiplyScalar(1000).toArray()
}
