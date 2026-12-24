import * as T from 'three'
import {kit} from './kit.js'
import {shell,dock,station} from './structure.js'
import {furnish} from './details.js'
import {move} from './spatial.js'
import {traffic} from '../world.js'

export function stage(canvas,blocks,s,source){
  const renderer=new T.WebGLRenderer({canvas,antialias:!source.proof,alpha:false,powerPreference:'high-performance'})
  const camera=new T.PerspectiveCamera(69,1,.045,160)
  const scene=new T.Scene()
  scene.background=new T.Color(0x0a151f)
  scene.fog=new T.FogExp2(0x324355,.018)
  const ceilingCut=new T.Plane(new T.Vector3(0,-1,0),2.1)
  const low=source.economy||matchMedia('(max-width:650px)').matches
  renderer.shadowMap.enabled=!low
  renderer.shadowMap.type=T.PCFShadowMap
  renderer.shadowMap.autoUpdate=false
  let site,model,light,cross=false,yaw,pitch,track
  let look='service',mono=false
  function grade(){
    const cinema=look==='cinema',night=look==='night'
    for(const node of scene.children){
      if(!node.isLight)continue
      const {color,intensity}=node.userData.base??={color:node.color.clone(),intensity:node.intensity}
      node.color.copy(color)
      node.intensity=intensity
      if(node.isHemisphereLight){
        if(cinema||night)node.color.setHex(night?0x7d9ad0:0xbddded)
        node.intensity*=night ? .27 : cinema ? .57 : 1
      }else if(node.isDirectionalLight){
        if(cinema||night)node.color.setHex(night?0x789bcc:0xffd5aa)
        node.intensity*=night ? .24 : cinema ? .77 : 1
      }else{
        if(cinema&&node.position.x>0)node.color.setHex(0xffb979)
        node.intensity*=night ? .38 : cinema ? 1.28 : 1
      }
    }
    canvas.dataset.light=look
    canvas.style.filter=mono?'grayscale(1)':''
  }
  const eye=new T.Vector3()
  function resize(){
    const w=canvas.clientWidth||1,h=canvas.clientHeight||1
    const ratio=Math.min(window.devicePixelRatio,low?1:1.4,Math.sqrt(1800000/(w*h)))
    renderer.setSize(Math.round(w*ratio),Math.round(h*ratio),false)
    camera.aspect=w/h
    camera.fov=w<h?82:69
    camera.updateProjectionMatrix()
  }
  function orient(){
    if(cross){
      const [,,a,b]=site.bounds
      const h=Math.max(site.depth,site.width/camera.aspect)*.84
      camera.position.set(0,h,(a+b)/2+.001)
      camera.lookAt(0,0,(a+b)/2)
      renderer.clippingPlanes=[ceilingCut]
    }else{
      camera.position.copy(eye)
      camera.rotation.set(pitch,yaw,0,'YXZ')
      renderer.clippingPlanes=[]
    }
  }
  function draw(){
    orient()
    renderer.render(scene,camera)
    const {calls,triangles}=renderer.info.render
    const {textures,geometries}=renderer.info.memory
    canvas.dataset.frame=[calls,triangles,textures,geometries].join(',')
    canvas.dataset.position=eye.toArray().map(v=>v.toFixed(2)).join(',')
    canvas.dataset.sector=site.id
  }
  function reset(){
    eye.fromArray(site.start);yaw=site.start[3];pitch=-.045
    cross=false
  }
  function load(next,branch='A',retain=false){
    light?.shadow.dispose()
    model?.dispose()
    site=next;track=branch
    site.solids.length=0
    if(!retain)reset()
    const t=traffic(s,blocks)
    const warm=site.b.zone==='HAB'
    scene.add(new T.HemisphereLight(warm?0xffedcd:0xe9f6ff,0x8aa6bf,warm&&t.shift===2 ? .75 : 1.15))
    light=new T.DirectionalLight(0xfff1dc,1.16)
    light.position.set(4,13,2);light.castShadow=true
    light.shadow.mapSize.set(1024,1024)
    Object.assign(light.shadow.camera,{left:-24,right:24,top:24,bottom:-24,near:.1,far:38})
    light.shadow.camera.updateProjectionMatrix()
    light.shadow.normalBias=.018
    light.shadow.bias=-.00045
    scene.add(light)
    for(const [i,z] of [site.bounds[2]+site.depth*.27,site.bounds[2]+site.depth*.74].entries()){
      const fill=new T.PointLight(i===0?modelColor(site):0xd5efff,site.cabin?9:54,site.cabin?7:15,1.6)
      fill.position.set(i?1:-1,site.ceiling-.8,z)
      scene.add(fill)
    }
    const key=new T.PointLight(0xd8f6ff,site.cabin?3:18,9,1.7)
    key.position.set(0,site.ceiling*.6,site.lock?-3:1)
    scene.add(key)
    grade()
    model=kit(scene,site,low)
    shell(model,site)
    if(site.lock)dock(model,site,s,source)
    if(site.platform)station(model,site,s,t,track)
    furnish(model,site,s,source,t)
    model.finish()
    renderer.shadowMap.needsUpdate=true
    resize()
    draw()
  }
  function modelColor(p){
    return p.b.zone==='HAB'?0xffc08c:p.lock?0xffad64:0x99dcff
  }
  function travel(x,y,z){
    if(cross)return
    move(site,eye,x*Math.cos(yaw)+z*Math.sin(yaw),y,z*Math.cos(yaw)-x*Math.sin(yaw))
    draw()
  }
  function turn(dx,dy){
    if(cross)return
    yaw-=dx
    pitch=T.MathUtils.clamp(pitch-dy,-1.24,1.24)
    draw()
  }
  const observer=new ResizeObserver(()=>{if(site){resize();draw()}})
  if(!source.proof)observer.observe(canvas)
  return {load,eye,travel,turn,
    lighting(name,gray=false){look=name;mono=gray;grade();draw()},
    snapshot(){
      draw()
      const out=document.createElement('canvas')
      out.width=canvas.width;out.height=canvas.height
      const g=out.getContext('2d')
      if(mono)g.filter='grayscale(1)'
      g.drawImage(canvas,0,0)
      return out.toDataURL()
    },
    // Offline production uses its own stage, never the live walking camera.
    shot(from,to,fov){
      camera.position.fromArray(from)
      camera.lookAt(...to)
      camera.fov=fov
      camera.updateProjectionMatrix()
      renderer.render(scene,camera)
    },
    get scene(){return scene},
    recenter(){yaw=site.start[3];pitch=-.045;cross=false;draw()},
    pass(z){move(site,eye,0,0,z-eye.z);draw()},
    common(){
      reset()
      move(site,eye,0,0,-eye.z)
      yaw=Math.PI/2
      draw()
    },
    cut(){cross=!cross;draw();return cross},
    get cutting(){return cross},
    get site(){return site},
    refresh(){load(site,track,true)},
    dispose(){
      observer.disconnect()
      light?.shadow.dispose()
      model?.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      site=null
    }}
}
