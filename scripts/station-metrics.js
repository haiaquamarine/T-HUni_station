import * as THREE from 'three'
import { createHash } from 'node:crypto'

// Inventory authored exterior geometry in Node. No texture pixels are generated.
// The digest includes vertices, normals, UVs, indices and instance transforms.
export function measureStation(createStation) {
  const noop = () => {}
  const gradient = () => ({ addColorStop: noop })
  const previous = globalThis.document
  globalThis.document = { createElement: () => {
    const canvas = {}
    canvas.getContext = () => ({
      canvas, fillRect: noop, createRadialGradient: gradient, createLinearGradient: gradient,
      translate: noop, save: noop, restore: noop, scale: noop, transform: noop,
      getImageData: () => ({ data: [] }), putImageData: noop,
    })
    return canvas
  } }
  try {
    const { station } = createStation()
    const meshes = new Set()
    const materials = new Set()
    const textures = new Set()
    const buffers = new Set()
    const bounds = new THREE.Box3()
    const hash = createHash('sha256')
    let triangles = 0
    let sprites = 0
    let batches = 0
    let instances = 0
    station.traverse(object => {
      if (!object.isMesh && !object.isSprite) return
      materials.add(object.material)
      for (const prop of Object.values(object.material)) {
        if (prop?.isTexture) textures.add(prop)
      }
      if (object.isSprite) {
        sprites++
        return
      }
      batches++
      const geo = object.geometry
      meshes.add(geo)
      for (const attr of [geo.index, geo.attributes.position, geo.attributes.normal,
        geo.attributes.uv, object.instanceMatrix]) {
        if (!attr) continue
        hash.update(attr.array)
        buffers.add(attr.array.buffer)
      }
      if (object.isInstancedMesh) {
        object.computeBoundingBox()
        bounds.union(object.boundingBox)
      } else {
        geo.computeBoundingBox()
        bounds.union(geo.boundingBox)
      }
      const count = object.isInstancedMesh ? object.count : 1
      triangles += count * (geo.index?.count ?? geo.attributes.position.count) / 3
      instances += count
    })
    return {
      dimensionsKmXYZ: bounds.getSize(new THREE.Vector3()).toArray().map(n => +n.toFixed(6)),
      triangles, instances, batches, sprites, geometries: meshes.size, materials: materials.size,
      textures: textures.size, geometryBufferBytes: [...buffers].reduce((n, b) => n + b.byteLength, 0),
      texturePixels: [...textures].reduce((n, t) => n + t.image.width * t.image.height, 0),
      geometrySha256: hash.digest('hex'),
    }
  } finally {
    if (previous === undefined) delete globalThis.document
    else globalThis.document = previous
  }
}
