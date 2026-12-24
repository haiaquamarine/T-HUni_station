import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {addSolid} from './spatial.js'

export const ink=0x14212c,edge=0x364854,panel=0x82929b,white=0xc8d4d9,
  amber=0xffb24d,ice=0x95f0fc,green=0x70f5c3,red=0xff6453
const accents={FRT:amber,KEEL:ice,HAB:green,CMD:0x7fbcff,AGR:0xb8f08a,
  TANK:0xadabff,NAV:ice,DRV:0x6ce6ff,PWR:amber}
export const hex=n=>'#'+n.toString(16).padStart(6,'0')

function canvas(w,h,paint){
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  paint(c.getContext('2d'),w,h)
  const map=new T.CanvasTexture(c)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  return map
}
function gradient(color){
  return canvas(128,128,ctx=>{
    const g=ctx.createRadialGradient(64,64,0,64,64,64)
    g.addColorStop(0,color);g.addColorStop(.5,color+'55');g.addColorStop(1,color+'00')
    ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
  })
}
function floorMap(){
  const m=canvas(512,512,ctx=>{
    ctx.fillStyle='#485763';ctx.fillRect(0,0,512,512)
    ctx.strokeStyle='#1b2732';ctx.lineWidth=5;ctx.strokeRect(0,0,512,512)
    ctx.strokeStyle='#697681';ctx.lineWidth=2;ctx.strokeRect(4,4,504,504)
    for(let k=0;k<4;k++){
      ctx.translate(512,0);ctx.rotate(Math.PI/2)
      ctx.fillStyle='#222c35';ctx.fillRect(18,18,10,10)
      ctx.fillRect(205,0,102,9);ctx.fillRect(231,14,50,4)
      ctx.fillStyle='#87939a';ctx.fillRect(19,19,7,6)
    }
    for(let i=0;i<3600;i++){
      ctx.fillStyle=i%2?'#ffffff0c':'#00000014'
      ctx.fillRect(i*37.51%510,i*i*1.391%510,3,1)
    }
  })
  m.wrapS=m.wrapT=T.RepeatWrapping
  return m
}

// Group repeated hard-surface parts by primitive and finish. All dimensions
// supplied to the kit are metres. One kit owns exactly one viewing sector.
export function kit(scene,site,low=false) {
  const types={
    box:new T.BoxGeometry(),round:low?new T.BoxGeometry():new RoundedBoxGeometry(1,1,1,1,.085),
    pipe:new T.CylinderGeometry(.5,.5,1,low?8:20),
    ball:new T.SphereGeometry(.5,low?8:16,low?6:10),
    blade:new T.SphereGeometry(.5,6,5),
    ring:new T.TorusGeometry(.46,.04,8,low?24:48),plane:new T.PlaneGeometry()
  }
  const light=new T.MeshBasicMaterial()
  const metal=new T.MeshStandardMaterial({metalness:.36,roughness:.55})
  const paint=new T.MeshStandardMaterial({roughness:.74})
  const glow=new T.MeshBasicMaterial({map:gradient('#ffffff'),transparent:true,depthWrite:false,
    blending:T.AdditiveBlending,opacity:.32})
  const ao=new T.MeshBasicMaterial({map:gradient('#000000'),transparent:true,depthWrite:false,opacity:.8})
  const groups=new Map(),plots=new Map()
  const tmp=new T.Object3D(),tone=accents[site.b.zone]
  const owned=new Set([...Object.values(types),metal,light,paint,glow,ao,glow.map,ao.map])
  function part(type,mat,color,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    const key=type+mat.id
    if(!groups.has(key))groups.set(key,{geometry:types[type],mat,parts:[]})
    tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.set(rx,ry,rz);tmp.updateMatrix()
    groups.get(key).parts.push([tmp.matrix.clone(),new T.Color(color)])
  }
  const box=(c,...args)=>part('box',metal,c,...args)
  const soft=(c,...args)=>part('round',paint,c,...args)
  const pipe=(c,...args)=>part('pipe',metal,c,...args)
  const orb=(c,...args)=>part('ball',paint,c,...args)
  const leaf=(c,...args)=>part('blade',paint,c,...args)
  const lamp=(c,...args)=>part('box',light,c,...args)
  const ring=(c,...args)=>part('ring',light,c,...args)
  const shine=(c,x,y,z,w,h,rx=0,ry=0)=>part('plane',glow,c,x,y,z,w,h,1,rx,ry)
  function glass(...args){
    const mat=new T.MeshStandardMaterial({transparent:true,opacity:.125,depthWrite:false,
      color:0x8bdfff,roughness:.18,side:T.DoubleSide})
    owned.add(mat)
    part('plane',mat,0xffffff,...args)
  }
  function solid(x,z,w,d){
    addSolid(site,x,z,w,d)
    part('plane',ao,0xffffff,x,.016,z,w*1.85,d*1.75,1,-Math.PI/2)
  }
  function floor(){
    const {width,depth,bounds:[,,a,b]}=site
    const map=floorMap()
    map.repeat.set(width/2,depth/2)
    const mat=new T.MeshStandardMaterial({map,metalness:.28,roughness:.47})
    owned.add(map);owned.add(mat)
    part('plane',mat,0xffffff,0,0,(a+b)/2,width,depth,1,-Math.PI/2)
  }
  function screen(key,x,y,z,w,h,draw,ry=0){
    if(!plots.has(key)){
      const tex=canvas(768,Math.max(92,Math.min(512,Math.round(768*h/w))),draw)
      const mat=new T.MeshBasicMaterial({map:tex})
      owned.add(tex);owned.add(mat)
      plots.set(key,mat)
    }
    part('plane',plots.get(key),0xffffff,x,y,z,w,h,1,0,ry)
  }
  function sign(title,sub,x,y,z,w,h,c=tone,ry=0){
    screen([title,sub,c,w,h].join('|'),x,y,z,w,h,(g,W,H)=>{
      g.fillStyle='#081723';g.fillRect(0,0,W,H)
      g.fillStyle=hex(c);g.fillRect(0,0,12,H)
      g.fillRect(W-57,15,35,5)
      g.textBaseline='middle'
      g.font='bold '+Math.min(154,H*(sub ? .46 : .64))+'px sans-serif'
      g.fillStyle='#e9f6fa';g.fillText(title,36,H*(sub ? .36 : .52),W-78)
      if(sub){
        g.font='bold '+Math.min(55,H*.2)+'px monospace'
        g.fillStyle=hex(c);g.fillText(sub,38,H*.8,W-56)
      }
    },ry)
  }
  function finish(){
    for(const {geometry,mat,parts} of groups.values()){
      const mesh=new T.InstancedMesh(geometry,mat,parts.length)
      parts.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
      mesh.castShadow=mat===paint
      mesh.receiveShadow=!mat.isMeshBasicMaterial
      scene.add(mesh);owned.add(mesh)
    }
    groups.clear()
  }
  function dispose(){for(const item of owned)item.dispose();owned.clear();scene.clear()}
  return {tone,glass,box,soft,pipe,orb,leaf,lamp,ring,shine,sign,screen,solid,floor,finish,dispose}
}
