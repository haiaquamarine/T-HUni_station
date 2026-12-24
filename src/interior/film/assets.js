import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Scene} from 'three'

// Export in local metres. Keep instance matrices, linear colours and embedded
// textures. Leave the moving camera and the three lighting rigs in the viewer.
export async function exportSector(source){
  const scene=new Scene()
  for(const item of source.children)if(item.isMesh)scene.add(item.clone())
  const buffer=await new GLTFExporter().parseAsync(scene,{binary:true})
  const restored=await new GLTFLoader().parseAsync(buffer,'')
  const count=root=>{
    let instances=0,colors=0
    root.traverse(o=>{
      if(!o.isMesh)return
      instances+=o.count??1
      if(o.instanceColor)colors+=o.instanceColor.count
    })
    return {instances,colors}
  }
  const before=count(scene),after=count(restored.scene)
  if(!before.instances||before.instances!==after.instances||before.colors!==after.colors)
    throw Error('Instance or colour count changed: '+JSON.stringify({before,after}))
  const bytes=new Uint8Array(buffer)
  let data=''
  for(let i=0;i<bytes.length;i+=24576)data+=btoa(String.fromCharCode(...bytes.subarray(i,i+24576)))
  return {data,...after}
}
