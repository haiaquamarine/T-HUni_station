import * as T from 'three'
import {kit,ink,edge,white,ice,amber,green} from '../interior/walk/kit.js'
import {clear,move} from '../interior/walk/spatial.js'
import {shops,districts,at} from './plan.js'
import {room} from './rooms.js'

const pi=Math.PI,brass=0xcd9551,pearl=0xf9efe0,gold=0xffd994
export function phase(t){
  const h=t%1440/60
  return h<5||h>=20?'Đêm':h<8?'Bình minh':h<17?'Ban ngày':'Hoàng hôn'
}
const lighting={
  'Bình minh':[0xf5b797,0x90b5e1,1.32,0xffd3aa],
  'Ban ngày':[0xcdeaff,0xc2eaff,1.82,0xfff2da],
  'Hoàng hôn':[0xff946a,0xa79bee,1.21,0xffac71],
  'Đêm':[0x264366,0x5489ce,.73,0x74baf2],
  'Dự phòng':[0x091424,0x495d76,.35,0xff6d4d]
}
function plaza(k,d,opts){
  const tone=d.color
  let seed=182+Number(d.id[1])
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  function tree(x,z,h){
    k.solid(x,z,1.85,1.85)
    k.pipe(edge,x,.26,z,1.94,.5,1.94)
    k.pipe(white,x,.5,z,2,.09,2)
    k.pipe(0x3c5733,x,.54,z,1.7,.08,1.7)
    k.pipe(0x634735,x,h*.36,z,.2,h*.65,.22)
    for(let i=0;i<26;i++){
      const a=i*2.4,l=rand()*1.38
      k.leaf([0x36562d,0x609441,0x8fb33c,0x316440,0x79a942,0xb0be56][i%6],
        x+Math.cos(a)*l,h-.5*l+rand()*.78,z+Math.sin(a)*l,1.38,.9,1.12,.2,a,.2)
      if(i<12)k.leaf(0x78a849,x+.55*Math.cos(a),.84,z+.55*Math.sin(a),.22,.96,.28,0,a,.84)
    }
    for(const s of [-1,1])k.pipe(0x674536,x+s*.36,h*.66,z,.1,h*.44,.1,0,0,-s*.48)
  }
  k.floor()
  for(let z=-53;z<54;z+=3){
    k.box(0x7a8486,0,-.006,z,8.4,.008,2.985)
    for(const s of [-1,1]){
      k.box(0xb6afa2,s*6.66,.006,z,4.78,.008,2.98)
      for(const x of [4.23,8.52])k.lamp(x===4.23?tone:gold,s*x,.018,z,.048,.02,2.95)
      k.box(0x41515c,s*2.9,.013,z,.024,.006,3)
      k.lamp(pearl,s*4.49,.02,z,.22,.015,.04)
    }
  }
  for(const s of [-1,1]){
    for(let z=-48;z<=48;z+=12){
      tree(s*5.97,z,3.5+rand()*1.3)
      k.solid(s*5.9,z+2.4,1,2.13)
      k.box(edge,s*5.9,.27,z+2.4,.75,.46,1.9)
      for(let j=0;j<5;j++)k.box(0xbc7d49,s*(5.54+j*.18),.51,z+2.4,.16,.1,2.06)
      k.lamp(gold,s*5.5,.31,z+2.4,.02,.05,1.82)
      // Stepped residential gallery, service ribs and curb lighting
      for(let y=4;y<16;y+=3.9){
        const x=9.75+(y-4)*.25
        k.box(edge,s*x,y+1.95,z,1.1,3.9,12)
        k.box(white,s*(x-.9),y+.12,z,3,.42,12)
        k.box(ink,s*(x-.95),y+.36,z,3,.14,12)
        k.lamp(y===4?tone:gold,s*(x-2.46),y+.15,z,.04,.082,11.88)
        k.box(brass,s*(x-2.36),y+1.38,z,.06,.084,12)
        for(let j=0;j<12;j++){
          const a=z-5.5+j
          k.box(ink,s*(x-2.36),y+.89,a,.06,1,.054)
          k.box(0x253e50,s*(x-.56),y+2.08,a,.16,2.74,.95)
          if(rand()>.32)k.lamp([0xffdb96,0xaee3ea,0xffe7bc,0x527784][j%4],s*(x-.66),y+2.2,a,.035,2.36,.8)
          if(j%4===0){
            k.box(0x674439,s*(x-1.3),y+1.94,a,1.62,3.28,.27)
            k.box(brass,s*(x-2.2),y+1.94,a,.24,3.28,.1)
          }
          if(j%3)k.leaf(0x436d38,s*(x-2.13),y+.9,a,.86,.87,1.25)
        }
      }
      k.box(white,s*8.25,7.94,z,.62,15.88,.67)
      k.box(edge,s*7.89,7.85,z,.14,15.7,.51)
      k.solid(s*8.18,z,.93,.7)
      k.lamp(gold,s*7.8,8,z,.06,15,.071)
      k.box(pearl,s*7.16,13.3,z,.5,7.6,.55,0,0,-s*.39)
      // Vault bows form the artificial sky's visible support structure.
      for(let i=0;i<8;i++){
        const a=(i+.5)*pi/16
        k.box(white,s*12.7*Math.sin(a),15.8+7*Math.cos(a),z,2.59,.25,.36,0,0,-s*Math.atan2(7*Math.sin(a),12.7*Math.cos(a)))
        if(i%2===0)k.box(edge,s*12.7*Math.sin(a),15.8+7*Math.cos(a),0,.1,.13,109)
      }
    }
    // Terminals at both ends
    k.box(edge,0,11,s*54.25,43,22,.46)
    for(let j=-9;j<=9;j++){
      k.box(ink,j*2.2,10,s*53.9,2,18,.17)
      for(let i=1;i<10;i++)k.lamp(rand()>.58?gold:0x437484,j*2.2,i*2,s*53.78,1.76,1.44,.06)
    }
    for(const x of [-5,0,5]){
      k.box(white,x,1.93,s*53.53,4.8,3.8,.45)
      k.box(ink,x,1.68,s*53.26,3.5,3.36,.23)
      k.lamp(tone,x,1.48,s*53.1,.044,2.9,.12)
    }
    if(!opts.blind)k.sign((s>0?d.station:'T')+'    /    '+(s>0?'A   •   B':'KỸ THUẬT'),
      s>0?'GA TRUNG CHUYỂN    ↑    THANG':'LỐI KÍP TRỰC   •   ĐÓNG',0,4.75,s*53,8,1.74,tone,s>0?pi:0)
    k.solid(0,s*53.52,42,1.06)

  }
  for(const x of [-15,15])for(const z of [-51,51]){
    k.box(edge,x,2,z,12,4,6);k.solid(x,z,12,6)
  }
  for(const v of shops)room(k,v,tone,opts)
  for(const z of [-26,-32,-38]){
    for(const x of [-2.45,2.45])tree(x,z,4.4+rand()*1.8)
    k.lamp(green,0,.02,z,1.5,.015,.08)
  }
  // Raised, sealed garden basin and district landmark
  k.solid(0,0,4.87,4.87)
  for(const [y,r,c] of [[.12,5.4,edge],[.29,5.16,brass],[.46,5.02,ink],[.62,5.1,pearl],[.74,4.45,0x254c42]])
    k.pipe(c,0,y,0,r,.17,r)
  for(let i=0;i<76;i++){
    const a=i*2.4,r=1+rand()*1.04
    k.leaf(i%2?0x6a9638:0x49844c,r*Math.cos(a),1,r*Math.sin(a),.28,.5+rand(),.29,0,-a,-.6)
  }
  k.pipe(brass,0,2.1,0,.39,3.4,.39)
  k.pipe(ink,0,1.46,0,1.22,1.56,1.22)
  const n=Number(d.id[1])
  k.orb(brass,0,5,0,2.5,2.5,2.5)
  for(let j=0;j<12;j++){
    const a=j*pi/6
    k.ring(0xc28e47,0,5,0,2.52,2.52,.08,0,a)
  }
  for(let i=0;i<3;i++){
    const a=i*pi/3+n*.37
    k.ring(i===1?tone:gold,0,5,0,6+i*.65,6+i*.65,.24,.38,a,.42)
    k.orb(i===1?white:brass,Math.cos(a)*3.1,5,Math.sin(-a)*3.1,.43,.43,.43)
  }
  for(let j=0;j<n;j++)k.ring(gold,0,3+j*.16,0,1.05,1.05,.42,pi/2)
  // Six silhouettes are readable even with the lettering hidden.
  for(const x of [-5.1,5.1]){
    const z=-9.7,y=7.86
    if(n===1)for(const r of [.5,1,1.5])k.ring(tone,x,y,z,r,r,.3)
    if(n===2)for(let i=0;i<6;i++)k.box(tone,x,y,z,.26,1.6,.08,0,0,i*pi/6)
    if(n===3)for(const a of [-1,1])k.lamp(tone,x,y,z,1.64,.17,.08,0,0,a*.82)
    if(n===4)for(const a of [0,1])k.lamp(tone,x,y,z,.44,1.56,.08,0,0,a*pi/2)
    if(n===5)for(const a of [-1,1])k.leaf(tone,x+.36*a,y,z,.62,1.62,.08,0,0,-a*.46)
    if(n===6)for(const a of [-1,0,1])k.lamp(tone,x+a*.51,y,z,.26,1.5-.45*a,.08)

    k.box(ink,x,7.5,-10,2.5,4.8,.15)
    if(!opts.blind)k.sign(d.id,d.focus,x,6.18,-9.9,2.38,1.8,tone)
  }
  if(opts.fault.block){
    k.solid(-4,8,9,.32)
    k.box(edge,-4,.72,8,9,1.44,.32);k.lamp(0xff7950,-4,1.46,8,9,.07,.32)
  }
}

export function lookout(id){
  const p=at(id)
  return {x:p.side*6.5||0,y:1.64,z:p.z,yaw:p.side?-p.side*pi/2:0,pitch:p.side?-.03:.148}
}
export function createView(canvas,mode='standard'){
  const eco=mode==='eco',studio=mode==='studio'
  const renderer=new T.WebGLRenderer({canvas,antialias:!eco,powerPreference:'high-performance'})
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFShadowMap
  renderer.shadowMap.autoUpdate=false
  renderer.setPixelRatio(studio?1:eco?Math.min(devicePixelRatio,.72):Math.min(devicePixelRatio,1.5))
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(65,1,.06,186)
  const pos=lookout('plaza')
  let site,parts,crowd,light,people=[],dirty=true
  function resize(){
    renderer.setSize(innerWidth,innerHeight,false)
    cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();dirty=true
  }
  if(studio){
    renderer.setSize(canvas.width,canvas.height,false)
    cam.aspect=canvas.width/canvas.height;cam.updateProjectionMatrix()
  }else{resize();window.addEventListener('resize',resize)}
  function build(options){
    light?.shadow.dispose();parts?.dispose();crowd?.dispose()
    site={b:{zone:'HAB'},bounds:[-20.7,20.7,-53,53],width:42,depth:108,ceiling:22,solids:[]}
    parts=kit(scene,site,true)
    const d=districts.find(q=>q.id===options.d)
    plaza(parts,d,options)
    const [sky,fill,intensity,sun]=lighting[options.outage?'Dự phòng':phase(options.t)]
    scene.background=new T.Color(sky)
    scene.fog=new T.FogExp2(sky,.0105)
    scene.add(new T.HemisphereLight(fill,0xffcfb8,intensity*.8))
    const key=new T.DirectionalLight(sun,intensity*2.1)
    light=key
    key.position.set(13,66,-27)
    key.castShadow=true
    Object.assign(key.shadow.camera,{left:-59,right:59,top:59,bottom:-59,near:2,far:155})
    key.shadow.camera.updateProjectionMatrix()
    key.shadow.mapSize.setScalar(eco?768:2048)
    key.shadow.bias=-.00018
    key.shadow.normalBias=.025
    key.shadow.radius=2
    scene.add(key)
    for(const x of [-1,1]){
      const bounce=new T.DirectionalLight(0xffe1b4,options.outage?.12:.72)
      bounce.position.set(x,1.8,.62);scene.add(bounce)
    }
    for(let i=0;i<340;i++){
      const x=Math.sin(i*2.4)*12.4
      const h=16+7*Math.sqrt(1-(x/12.7)**2)
      parts.lamp(i%5?pearl:d.color,x,h-.26,(i*23.41%107)-53,.059,.07,.08)
    }
    parts.finish()
    for(const m of scene.children)if(m.receiveShadow&&!m.material.transparent)m.castShadow=true
    renderer.shadowMap.needsUpdate=true
    if(!clear(site,pos.x,pos.z))Object.assign(pos,lookout('plaza'))
    dirty=true
  }
  function residents(list){
    crowd?.dispose()
    const group=new T.Group()
    crowd=kit(group,{...site,solids:[]},true)
    people=[]
    for(const p of list){
      const x=(p.i%2?1:-1)*(3.2+p.i%7*.34),z=(p.i*31%99)-49
      if(!clear(site,x,z)||Math.hypot(pos.x-x,pos.z-z)>32||
        people.some(q=>Math.hypot(q.x-x,q.z-z)<1))continue
      people.push({x,z,id:p.id})
      const c=[0xd9763b,0x296d83,0xf3de9c,0x546589,0x148d84][p.i%5]
      const skin=p.i%2?0xda9d75:0x9c6646
      crowd.orb(skin,x,1.59,z,.27,.34,.29);crowd.orb(ink,x,1.7,z,.29,.19,.32)
      crowd.orb(c,x,1.15,z,.53,.78,.39)
      crowd.pipe(c,x,1.03,z,.395,.47,.35)
      for(const s of [-1,1]){
        crowd.pipe(ink,x+s*.11,.45,z,.173,.86,.18,s*.1)
        crowd.pipe(c,x+s*.25,1.12,z,.14,.57,.14,-s*.24)
        crowd.orb(skin,x+s*.25,.83,z+s*.07,.135,.17,.14)
        crowd.orb(ink,x+s*.11,.069,z+s*.05,.2,.138,.36)
      }
      crowd.solid(x,z,.6,.47)
      if(people.length>=20)break
    }
    crowd.finish();scene.add(group)
    renderer.shadowMap.needsUpdate=true
    const dispose=crowd.dispose
    crowd.dispose=()=>{scene.remove(group);dispose()}
    dirty=true
  }
  function draw(){
    if(!dirty)return
    cam.position.copy(pos);cam.rotation.set(pos.pitch,pos.yaw,0,'YXZ')
    renderer.render(scene,cam);dirty=false
  }
  function step(u,v,y,p){
    pos.yaw+=y;pos.pitch=T.MathUtils.clamp(pos.pitch+p,-1.29,1.29)
    const a=Math.cos(pos.yaw),b=Math.sin(pos.yaw)
    move(site,pos,u*a-v*b,0,-v*a-u*b);dirty=true
  }
  function jump(id){
    const q=lookout(id)
    if(!clear(site,q.x,q.z))return false
    Object.assign(pos,q);dirty=true;return true
  }
  function dispose(){
    window.removeEventListener('resize',resize)
    light?.shadow.dispose();parts?.dispose();crowd?.dispose();renderer.dispose()
  }
  return {build,residents,draw,step,jump,pos,dispose,
    studio:studio?{scene,renderer,cam}:null,
    free:(x,z,r)=>clear(site,x,z,r),stats:()=>({...renderer.info.memory,calls:renderer.info.render.calls,
      triangles:renderer.info.render.triangles,visible:people.length})}
}
