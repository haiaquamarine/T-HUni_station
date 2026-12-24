import * as T from 'three'
import {modes} from '../../lighting/modes.js'
import {createPort} from '../../operations/port.js'
import {stage} from '../walk/stage.js'
import {clear,location} from '../walk/spatial.js'
import {locations} from '../layout.js'
import {initial} from '../world.js'
import {sample} from './track.js'

function apron(scene){
  const port=createPort()
  port.display(26)
  port.signage()
  const g=port.group
  const inverse=g.quaternion.clone().invert()
  g.position.set(-160,290.7,-780)
  g.quaternion.identity()
  g.scale.setScalar(1)
  // Scale the existing TH / 07 fascia for a second sign at the shuttle lock.
  const plate=g.children.at(-1)
  plate.position.set(160,-270,726)
  plate.scale.setScalar(.17)
  const bed=new T.Mesh(new T.BoxGeometry(200,.5,200),
    new T.MeshStandardMaterial({color:0x45505d,metalness:.25}))
  bed.position.y=-.28
  const grid=new T.GridHelper(200,40,0x61717a,0x222d37)
  const stars=new T.BufferGeometry()
  const xyz=[]
  for(let i=0;i<420;i++)xyz.push(-93+i*59.31%126,1+i*i*.138%58,-34-i*83.01%40)
  stars.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  const field=new T.Points(stars,new T.PointsMaterial({color:0x829cb4,size:.16}))
  const shadow=new T.Mesh(new T.CircleGeometry(1,48),new T.MeshBasicMaterial({color:0x1a222c}))
  shadow.rotation.x=-Math.PI/2
  shadow.scale.set(14,33,1)
  shadow.position.set(7,.015,0)
  scene.add(grid,field,shadow)
  // Transform the Mk.II reference sun into the local pad coordinate system.
  const [sun,color,,strength,front]=modes.reference
  const key=new T.DirectionalLight(color,strength)
  key.position.fromArray(sun).sub(new T.Vector3(0,1.7,0)).applyQuaternion(inverse)
  const fill=new T.DirectionalLight(0xd8def1,front)
  fill.position.set(13,14,19).applyQuaternion(inverse)
  scene.add(fill)
  const robot=g.getObjectByName('bot')
  robot.position.set(177,-290.7,762)
  // A crew-scale deck gauge at 1.75 m and nested mooring bands.
  const strip=new T.BoxGeometry()
  for(const side of [-1,1]){
    const paint=new T.MeshStandardMaterial({color:0xd59547})
    const lane=new T.Mesh(strip,paint)
    lane.position.set(16*side,.025,0)
    lane.scale.set(.24,.03,78)
    scene.add(lane)
    for(let i=0;i<8;i++){
      const mark=new T.Mesh(strip,paint)
      mark.position.set(side*16.7,.025,-35+i*10)
      mark.scale.set(1.3,.03,.24)
      scene.add(mark)
    }
    const gauge=new T.Mesh(strip,paint)
    gauge.position.set(18*side,.875,-23)
    gauge.scale.set(.27,1.75,.27)
    scene.add(gauge)
  }
  const lights=new T.HemisphereLight(0xc5e1ff,0x6d84ac,1.5)
  const bg=scene.background,fog=scene.fog
  scene.background=new T.Color(0x080c13)
  scene.fog=null
  scene.add(g,bed,key,lights)
  return ()=>{
    port.releaseSignage()
    scene.traverse(o=>{o.material?.dispose();o.geometry?.dispose();if(o.isInstancedMesh)o.dispose()})
    scene.clear()
    scene.background=bg;scene.fog=fog
  }
}

function diagram(g,route,u){
  g.fillStyle='#091520';g.fillRect(0,0,960,540)
  g.fillStyle='#193341'
  for(let i=0;i<960;i+=24)for(let j=0;j<540;j+=24)g.fillRect(i,j,1.2,1.2)
  g.fillStyle='#eaf4f5';g.font='bold 28px sans-serif'
  g.fillText(route?'K04    ←    K10':'T-HUni     /     Mk.III',90,114)
  g.font='bold 16px sans-serif'
  g.fillStyle='#8cabbf'
  g.fillText('← MŨI    −X',90,192);g.fillText('+X    ĐUÔI →',751,192)
  if(!route){
    g.beginPath();g.moveTo(60,265);g.bezierCurveTo(365,112,850,47,896,265)
    g.bezierCurveTo(850,483,365,418,60,265)
    g.fillStyle='#1b3948';g.fill()
    g.strokeStyle='#8cb9c9';g.stroke()
  }
  const dx=route?125:62.5
  for(const [i,col] of ['#6ee7cc','#ffb959'].entries()){
    const y=250+32*i
    g.fillStyle=col
    g.fillRect(105,y-1,750,2)
    for(let j=0;j<=(route?6:12);j++){
      const x=105+j*dx
      if(i)g.fillRect(x-5,y-5,10,10)
      else{
        g.beginPath();g.moveTo(x,y-8);g.lineTo(x-8,y+5);g.lineTo(x+8,y+5);g.fill()
        g.fillText('K'+String((route?4:0)+j).padStart(2,'0'),x-17,y-22)
      }
    }
    g.fillText(i?'■   G     Hàng hóa':'▲   A     Hành khách',105+i*236,365)
  }
  if(route){
    const x=855-750*u
    g.fillStyle='white';g.beginPath()
    g.moveTo(x-14,250);g.lineTo(x+9,238);g.lineTo(x+9,262);g.fill()
  }
}

export async function studio(width){
  const height=width*9/16
  const blocks=locations(await (await fetch('/docs/interior/LOCATIONS.csv')).text())
  const plate=new Image()
  plate.src='/docs/reference/c10/overview.png'
  await plate.decode()
  const canvas=document.createElement('canvas')
  document.body.replaceChildren(canvas)
  canvas.style.cssText='display:block;width:'+width+'px;height:'+height+'px'
  const s=initial()
  const view=stage(canvas,blocks,s,{economy:true,proof:true})
  const out=document.createElement('canvas')
  out.width=width;out.height=height
  const g=out.getContext('2d',{alpha:false})
  g.scale(width/960,width/960)
  const shade=g.createRadialGradient(480,260,160,480,260,570)
  shade.addColorStop(0,'#00000000');shade.addColorStop(1,'#02091485')
  let previous,release
  function frame(index,look='cinema',gray=false,clean=false){
    const {cut,u,eye,aim}=sample(index)
    const {id,label,fov,lock,seconds}=cut
    if(previous!==cut){
      release?.();release=null
      if(eye){
        Object.assign(s,{lock,inside:lock>=2?1:0,seconds,lastData:seconds})
        if(id==='07'){
          // Initialise renderer size before switching to the exterior set.
          view.load(location(blocks,'F01-L02-R01','crew',s))
          view.scene.clear()
          release=apron(view.scene)
        }else{
          const site=location(blocks,id,'crew',s)
          if(site.error)throw Error(id+': '+site.error)
          view.load(site)
          view.lighting(look)
        }
      }
      previous=cut
    }
    if(eye){
      if(id!=='07'&&!clear(view.site,eye[0],eye[2],.2))throw Error('Rail intersects '+id+' at '+index)
      if(id!=='07'&&canvas.dataset.light!==look)view.lighting(look)
      view.shot(eye,aim,fov)
      g.filter=gray?'grayscale(1)':'none'
      g.drawImage(canvas,0,0,960,540)
      g.filter='none'
      g.fillStyle=shade;g.fillRect(0,0,960,540)
    }else if(id==='overview'){
      const h=plate.height/plate.width*960
      g.fillStyle='#090b0f';g.fillRect(0,0,960,540)
      g.drawImage(plate,0,(540-h)/2,960,h)
    }else diagram(g,id==='route',u)
    if(!clean){
      g.font='bold 19px sans-serif'
      g.fillStyle='#07121ef0';g.fillRect(37,464,g.measureText(label).width+44,43)
      g.fillStyle='#77e2cb';g.fillRect(37,464,4,43)
      g.fillStyle='#e7f2f7';g.fillText(label,57,492)
      g.font='bold 13px monospace';g.fillStyle='#c8dfe9'
      g.fillText('T-HUni    /    III',762,490)
    }
    return out.toDataURL('image/jpeg',.95).split(',')[1]
  }
  return {frame,view}
}
