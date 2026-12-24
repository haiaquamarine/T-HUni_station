import {cast} from './cast.js'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {createView} from './scene.js'
import {population,census} from './people.js'
import {fresh} from './session.js'
import {time} from './plan.js'

// Lens positions in metres. The action is staged, the extras use S11's timetable.
export const fps=24, length=72
export const shots=[
  {title:'Thành phố thức giấc',t:395,lens:55,from:[-2,9.8,25],to:[1.3,8,19],target:[0,4,0]},
  {title:'Đường tới lớp',t:420,lens:56,from:[2,1.64,36],to:[4.15,1.64,31],target:[9,1.9,30]},
  {title:'Chạm thẻ vào lớp',t:421,lens:38,from:[7.94,1.65,28.6],to:[8.06,1.57,28.32],target:[8.62,1.38,28.05],reader:true},
  {title:'Giờ nghỉ trưa',t:735,lens:61,from:[6.9,1.57,18.9],to:[10,1.5,18.1],target:[15.7,1.26,17.5]},
  {title:'Vườn chiều',t:1158,lens:57,from:[-.9,1.58,-21],to:[.43,1.8,-25],target:[.22,2.45,-34]},
  {title:'Đêm trên vành',t:1320,lens:51,from:[1.15,2.1,12.8],to:[-1,3.35,16.9],target:[0,5,0]}
]
export const frames=shots.length*length
export function sample(frame){
  if(!Number.isInteger(frame)||frame<0||frame>=frames)throw RangeError('Khung ngoài phim')
  const index=Math.floor(frame/length),shot=shots[index],u=(frame%length)/(length-1)
  const travel=.32*u+.68*u*u*(3-2*u)
  return {index,shot,u,eye:shot.from.map((x,i)=>x+travel*(shot.to[i]-x))}
}

function reader(scene){
  const group=new T.Group(),glove=new T.Group()
  scene.add(group);group.add(glove)
  const rounded=new RoundedBoxGeometry(1,1,1,2,.16)
  const materials=[]
  function part(root,c,x,y,z,w,h,d,rotation=0,lit=false){
    const m=lit?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,roughness:.46,metalness:.22})
    materials.push(m)
    const mesh=new T.Mesh(rounded,m)
    mesh.position.set(x,y,z);mesh.scale.set(w,h,d);mesh.rotation.z=rotation;root.add(mesh)
    return mesh
  }
  group.position.set(8.66,1.4,28.02)
  part(group,0x354954,0,0,0,.105,.42,.27)
  part(group,0x081a28,-.056,0,0,.026,.38,.235)
  const led=part(group,0xffac55,-.074,.119,0,.009,.027,.18,0,true)
  for(let j=0;j<5;j++)part(group,0x92cbdc,-.073,.062-j*.021,-.045+j*.01,.012,.009,.084+j*.019,0,true)
  for(let j=0;j<8;j++)part(group,0x47647c,-.073,-.112,j*.019-.065,.01,.042,.009)
  // Gauntlet, cuff, articulated fingers and ID badge.
  part(glove,0x355363,-.195,-.184,.03,.33,.106,.122,.82)
  part(glove,0xd49244,-.095,-.074,.017,.054,.13,.13,.82)
  part(glove,0x273846,-.044,-.026,0,.116,.094,.072,.65)
  part(glove,0xede6ce,.014,.019,0,.012,.11,.156)
  part(glove,0x0e6466,.006,.048,0,.006,.018,.15)
  for(let i=0;i<4;i++)part(glove,0x3a5364,.006,-.029,-.05+i*.031,.043,.05,.027,.37)
  part(glove,0x526978,-.021,.007,.042,.04,.061,.032,-.23)
  return {pose(u){
    const a=ease(Math.min(1,u*2.4,3.6*(1-u)))
    glove.position.set(-.34+.231*a,-.25+.246*a,.13-.13*a)
    led.material.color.set(a>.98?0x52ffc4:0xffac55)
  },dispose(){scene.remove(group);rounded.dispose();materials.forEach(m=>m.dispose())}}
}
function ease(u){return u*u*(3-2*u)}

export function cinema(output){
  const source=document.createElement('canvas'),w=output.width,h=output.height
  source.width=w;source.height=h
  const v=createView(source,'studio'),{cam,scene,renderer}=v.studio
  const ctx=output.getContext('2d',{alpha:false})
  const crew=population(12000).filter(p=>p.d==='H3P')
  const glow=document.createElement('canvas')
  glow.width=w/4;glow.height=h/4
  const g=glow.getContext('2d')
  let current=-1,badge,count,actors
  const vignette=ctx.createRadialGradient(w/2,h*.45,h*.18,w/2,h*.45,w*.62)
  vignette.addColorStop(0,'#00112200');vignette.addColorStop(1,'#03111bb0')
  function paint(frame){
    const {index,shot,u,eye}=sample(frame)
    if(current!==index){
      badge?.dispose();actors?.dispose();badge=null
      const state=fresh();state.t=shot.t
      v.build(state);current=index
      const {positions}=census(crew,shot.t)
      Object.assign(v.pos,{x:eye[0],z:eye[2]})
      const extras=crew.filter(p=>['travelling','park','gate','queue'].includes(positions.get(p.id)))
      v.residents(extras)
      count=v.stats().visible
      actors=cast(scene,index)
      if(shot.reader)badge=reader(scene)
      cam.fov=shot.lens;cam.updateProjectionMatrix()
      // Local fill and highlights are confined to the staged sequence.
      const warm=new T.PointLight(0xffc678,shot.reader?1.05:84,shot.reader?3:14)
      warm.position.set(...(shot.reader?[8.07,2,28.25]:[shot.target[0]-1,4,shot.target[2]+1]))
      scene.add(warm)
      for(const o of scene.children)if(o.material?.isMeshStandardMaterial){
        o.material.roughness=.41
        if(o.material.metalness)o.material.metalness=.32
      }
    }
    badge?.pose(u)
    actors.pose(u)
    cam.position.set(...eye);cam.lookAt(...shot.target);renderer.render(scene,cam)
    ctx.save()
    ctx.filter='contrast(112%) saturate(115%)'
    ctx.drawImage(source,0,0);ctx.filter='none'
    g.filter='brightness(75%) contrast(165%) blur(3px)'
    g.drawImage(source,0,0,w/4,h/4)
    ctx.globalCompositeOperation='screen';ctx.globalAlpha=.31
    ctx.drawImage(glow,0,0,w,h);ctx.restore()
    ctx.fillStyle=vignette;ctx.fillRect(0,0,w,h)
    ctx.save();ctx.scale(w/960,h/540)
    ctx.fillStyle='#03090e';ctx.fillRect(0,0,960,39);ctx.fillRect(0,501,960,39)
    ctx.fillStyle='#82e4d1';ctx.font='600 14px monospace'
    ctx.fillText('T-HUni     /     MK.IV      +      H3P   ·   K04',26,25)
    ctx.fillText(time(shot.t)+'   /   0'+(index+1),805,25)
    ctx.fillStyle='#edece6';ctx.font='600 18px sans-serif'
    ctx.fillText(shot.title,26,526)
    ctx.textAlign='right';ctx.font='13px monospace';ctx.fillStyle='#9bb6c2'
    ctx.fillText('CẢNH DÀN DỰNG    /    THIÊN HÀ',932,525)
    ctx.restore()
    return {frame,index,eye,extras:count,staged:actors.count,at:time(shot.t),...v.stats()}
  }
  return {paint,dispose(){badge?.dispose();actors?.dispose();v.dispose()}}
}
