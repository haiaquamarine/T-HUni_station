// Runs in a temporary Vite page. Use the untouched C10 assembly, without
// the interactive LOD buffers, to ensure exports are independent of the last view.
import * as T from 'three'
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { createStation } from '../../src/hull.js'
import { createMaintenancePlatform } from '../../src/maintenance.js'
import { createPort } from '../../src/operations/port.js'
import { brushedTile } from '../../src/materials/finish.js'
import { cuts,sequence,duration,fps } from '../../src/cinematic/sequence.js'

function normalTexture(source) {
  const {width,height} = source.image
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  ctx.drawImage(source.image,0,0)
  const image = ctx.getImageData(0,0,width,height)
  const data = image.data
  const heightField = data.slice()
  const read = (x,y)=>heightField[((y+height)%height*width+(x+width)%width)*4]
  for(let y=0,k=0;y<height;y++) for(let x=0;x<width;x++,k+=4) {
    const a = (read(x-1,y)-read(x+1,y))/255
    const b = (read(x,y+1)-read(x,y-1))/255
    const gain = 127/Math.hypot(a,b,1)
    data[k]=128+a*gain
    data[k+1]=128+b*gain
    data[k+2]=128+gain
    data[k+3]=255
  }
  ctx.putImageData(image,0,0)
  const tex = new T.CanvasTexture(canvas)
  tex.wrapS=source.wrapS
  tex.wrapT=source.wrapT
  return tex
}

function bake(root) {
  const normals = new Map(), materials = new Map(), matrix = new T.Matrix4()
  let triangles=0, instances=0, sprites=0
  function visit(parent) {
    for (let mesh of [...parent.children]) {
      if (mesh.isSprite) {
        sprites++
        parent.remove(mesh)
        continue
      }
      if (mesh.isInstancedMesh) {
        const pieces = []
        for (let i=0;i<mesh.count;i++) {
          mesh.getMatrixAt(i,matrix)
          pieces.push(mesh.geometry.clone().applyMatrix4(matrix))
        }
        instances+=mesh.count
        const flat = new T.Mesh(mergeGeometries(pieces),mesh.material)
        flat.name = mesh.name
        flat.applyMatrix4(mesh.matrix)
        parent.remove(mesh)
        parent.add(flat)
        mesh=flat
      }
      if (mesh.isMesh) {
        const mat = mesh.material
        if (!materials.has(mat)) {
          let copy = mat.clone()
          if (mat.isMeshBasicMaterial) {
            copy = new T.MeshStandardMaterial({color:0x000000,emissive:mat.color,
              emissiveIntensity:mat.name.startsWith('Drive')?3:2.6,emissiveMap:mat.map})
          }
          if (mat.bumpMap) {
            if (!normals.has(mat.bumpMap)) normals.set(mat.bumpMap,normalTexture(mat.bumpMap))
            copy.normalMap = normals.get(mat.bumpMap)
            copy.normalScale.setScalar(mat.bumpScale>.01 ? .64 : .38)
            copy.bumpMap=null
            copy.bumpScale=1
          }
          // Keep the core HDR radiance in KHR_materials_emissive_strength.
          const peak = Math.max(...copy.emissive.toArray(),1)
          copy.emissive.multiplyScalar(1/peak)
          copy.emissiveIntensity *= peak
          copy.name = mat.name || (mat.isMeshBasicMaterial?'Lamp':'Finish')+'_'+materials.size
          materials.set(mat,copy)
        }
        mesh.material = materials.get(mat)
        const g = mesh.geometry
        triangles+=(g.index?.count??g.attributes.position.count)/3
        mesh.name ||= 'Part_'+mesh.id
        for (const key of ['position','normal','uv']) {
          if (!g.attributes[key]?.array.every(Number.isFinite)) throw Error(mesh.name+' invalid '+key)
        }
      }
      visit(mesh)
    }
  }
  root.updateMatrixWorld(true)
  visit(root)
  return {triangles,instances,sprites,materials:materials.size,normalMaps:normals.size}
}

function metres(name) {
  const group = new T.Group()
  group.name=name
  group.scale.setScalar(1000)
  return group
}
async function glb(root,name) {
  const report = bake(root)
  const bytes = await new GLTFExporter().parseAsync(root,{binary:true,onlyVisible:false,trs:true})
  const url = URL.createObjectURL(new Blob([bytes],{type:'model/gltf-binary'}))
  const link = document.createElement('a')
  link.href=url
  link.download=name+'.glb'
  link.click()
  return {...report,bytes:bytes.byteLength}
}

export async function pilot() {
  const root=metres('Pilot')
  const port=createPort()
  port.display(32)
  const ship=port.group.getObjectByName('Tender')
  ship.position.set(0,0,0)
  ship.scale.multiplyScalar(.001)
  root.add(ship)
  const cube=new T.Mesh(new T.BoxGeometry(.001,.001,.001),new T.MeshStandardMaterial())
  cube.name='Reference_1m'
  cube.position.set(.02,.0005,0)
  root.add(cube)
  return glb(root,'pilot')
}

export async function full() {
  const deck=createMaintenancePlatform()
  await deck.scannedHead
  const port=createPort()
  port.signage()
  const {station,setDrive}=createStation()
  setDrive(1)
  const root=metres('T-HUni_metres')
  deck.group.name='Maintenance'
  port.group.name='Berth_07'
  const pose=sequence(deck)
  const frames=[]
  for(let i=0;i<duration*fps;i++) {
    const p=pose(i/fps)
    if (p.position.length()>100 || p.target.length()>30 || p.focus<.0006) throw Error("Invalid camera scale at "+i)
    port.display(p.portTime)
    const moving={}
    for (const node of port.group.children) {
      if (node.isGroup && node.name) moving[node.name]=[...node.position.toArray(),...node.scale.toArray()]
    }
    frames.push({eye:p.position.toArray(),target:p.target.toArray(),up:p.up.toArray(),
      fov:p.fov,focus:p.focus,exposure:p.exposure,drive:p.drive,moving})
  }
  port.display(pose(0).portTime)
  root.add(station,port.group,deck.group)
  const report=await glb(root,'station')
  const {size,data}=brushedTile()
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=size
  canvas.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(data),size,size),0,0)
  return {report,brush:canvas.toDataURL().split(',')[1],track:{cuts,fps,duration,frames}}
}
