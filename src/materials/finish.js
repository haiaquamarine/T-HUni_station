import * as THREE from 'three'
import { randomSequence } from '../core/random.js'

// swatch id, sRGB, metallic fraction, perceptual roughness
export const swatches = [
  ['nickel',0xacaeaf,.91,.48], ['tungsten',0x777879,.87,.59], ['copper',0xb88561,.92,.44],
  ['zinc',0xa1a9ac,.86,.69], ['titanium',0x998979,.85,.49], ['steel',0x87898b,.86,.63],
  ['rescue',0xd67538,.14,.56], ['ivory',0xd3ccbb,.09,.51], ['stripe',0xe9ae52,.15,.62],
  ['navy',0x354652,.2,.71], ['primer',0x63544b,.14,.83], ['ash',0x999892,.22,.54],
  ['silica',0xb0aba4,.04,.86], ['carbide',0x47484b,.28,.78], ['porcelain',0xdedbd3,.05,.42],
  ['port',0x243946,.38,.16], ['optic',0x47707a,.55,.11], ['smoke',0x272932,.46,.19],
  ['carbon',0x383d40,.35,.63], ['weave',0x605f5b,.32,.69], ['laminate',0x878789,.27,.55],
  ['foil',0xb39562,.82,.73], ['felt',0x4c4a47,.02,.95], ['blanket',0x92816a,.59,.81],
  ['seal',0x242327,.01,.89], ['boot',0x393537,.02,.78], ['gasket',0x4e4440,.03,.83],
  ['temper',0x726474,.75,.54], ['oxide',0x675446,.63,.74], ['blueing',0x484f64,.73,.53],
]
export function finishes() {
  return Object.fromEntries(swatches.map(([name,color,metalness,roughness]) =>
    [name,new THREE.MeshStandardMaterial({ name,color,metalness,roughness })]))
}

// 32 m tile. RG encodes the central difference of the wrapped height field.
// B is wear, alpha unused. Keep the slope in linear space for mip filtering.
export function brushedTile() {
  const size = 256, data = new Uint8Array(size * size * 4)
  const random = randomSequence(629)
  const height = Float32Array.from({length: size*size}, () => random() * .28)
  const at = (x,y) => (x & 255) + (y & 255) * size
  for (let i=0; i<630; i++) {
    const x = random()*size|0, y = random()*size|0, length = 2 + random()**3*52
    for (let j=0; j<length; j++) height[at(x+j,y)] += (1-j/length)*.6
  }
  for (let y=0; y<size; y++) for (let x=0; x<size; x++) {
    const index = at(x,y)
    const slope = d => THREE.MathUtils.clamp(128+135*d,0,255)
    data.set([slope(height[at(x-1,y)]-height[at(x+1,y)]),
      slope(height[at(x,y-1)]-height[at(x,y+1)]), Math.min(255, height[index]*360),255],4*index)
  }
  return {data,size}
}

export function weather(station) {
  const {data,size} = brushedTile()
  const map = new THREE.DataTexture(data,size,size)
  map.wrapS = map.wrapT = THREE.RepeatWrapping
  map.generateMipmaps = map.needsUpdate = true
  map.minFilter = THREE.LinearMipMapLinearFilter
  map.magFilter = THREE.LinearFilter
  const materials = new Set()
  station.traverse(({material:m}) => {
    if (!m?.isMeshStandardMaterial || m.roughness < .4 || materials.has(m)) return
    materials.add(m)
    m.onBeforeCompile = shader => {
      shader.uniforms.brush = {value:map}
      const fields = 'varying vec3 yardP, yardN;\n'
      shader.vertexShader = fields + shader.vertexShader.replace('#include <project_vertex>', `
        vec4 yardLocal = vec4(transformed, 1.);
        #ifdef USE_INSTANCING
          yardLocal = instanceMatrix * yardLocal;
        #endif
        yardP = (modelMatrix * yardLocal).xyz / .032;
        yardN = inverseTransformDirection(transformedNormal, viewMatrix);
        #include <project_vertex>`)
      shader.fragmentShader = fields + 'uniform sampler2D brush;\n' + shader.fragmentShader
        .replace('#include <map_fragment>', `
          #include <map_fragment>
          vec3 w = pow(abs(yardN),vec3(4.));
          w /= max(.001, w.x+w.y+w.z);
          vec3 a = texture2D(brush,yardP.zy).rgb;
          vec3 b = texture2D(brush,yardP.xz).rgb;
          vec3 c = texture2D(brush,yardP.xy).rgb;
          float wear = dot(w,vec3(a.b,b.b,c.b))-.25;
          diffuseColor.rgb *= 1.+.49*wear;`)
        .replace('#include <roughnessmap_fragment>', `
          #include <roughnessmap_fragment>
          roughnessFactor = clamp(roughnessFactor-.34*wear,.09,1.);`)
        .replace('#include <normal_fragment_maps>', `
          #include <normal_fragment_maps>
          vec3 detail = w.x * vec3(0.,a.gr-.502) + w.y * vec3(b.r-.502,0.,b.g-.502)
                      + w.z * vec3(c.rg-.502,0.);
          normal = normalize(normal + mat3(viewMatrix)*detail*.53);`)
    }
  })
}
