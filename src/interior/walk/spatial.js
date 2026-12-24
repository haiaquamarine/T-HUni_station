import {resolveAddress,doorPath} from '../layout.js'
import {allowed,route} from '../network.js'
import {stepLock,lockStatus} from '../world.js'

// Metres in a local, Y-up frame. These are viewing sectors, not extra decks.
export const landing='F01-L02-R01'
export const lobby='F01-L02-R03'
export const home='H3P-L03-G13-R04'

export function location(blocks,address,role,s) {
  const raw=address.trim().toUpperCase()
  const block=blocks.get(raw)
  const automatic=block?.type==='STA'?(role==='cargo'?'-L00':'-L02'):
    block?.type==='RES'&&role!=='cargo'?'-L01':''
  const place=resolveAddress(blocks,raw+automatic)
  if(!place)return {error:'Không tìm thấy địa chỉ'}
  const {b,p}=place
  const n=p.level.n
  if(!allowed(b,role))return {error:'Không có quyền · '+b.id}
  if(b.id===s.fault.closed||b.id===s.fault.smoke||s.fault.farm&&b.id==='A2M')
    return {error:'Cô lập · '+b.id}
  if(b.type==='STA'&&((role==='cargo')!==(n===0)||n===1&&role!=='crew'))
    return {error:'Sai tầng · khách L02, hàng L00, kỹ thuật dành cho kíp trực'}
  const cabin=p.rooms.length===250
  const room=place.room||(cabin?p.rooms[123]:
    b.type==='STA'&&n===2?p.rooms[2]:
    b.id==='F02'&&n===2?p.rooms[2]:p.rooms[0])
  const id=room.id
  const inlet=b.type==='IN'&&n===2
  const entry=inlet&&['R01','R02','R05','R06'].includes(room.code)
  if(entry&&(b.id!=='F01'||!['R01','R02'].includes(room.code)||role==='cargo'))
    return {error:'Khóa chưa vận hành · chọn sảnh sau khóa'}
  if(s.fault.refuge&&b.id==='H3P'&&n===9&&room.code==='R01')return {error:'Cô lập nơi trú A'}
  if(!entry){
    const check=route(blocks,id,id,role,s.fault)
    if(check.error)return check
  }
  const right=['R07','R08'].includes(room.code)
  const bay=inlet&&['R03','R07'].includes(room.code)
  const lock=entry||bay&&b.id==='F01'&&!right
  const width=lock?10:cabin?16:Math.min(room.w,b.type==='BRG'?36:22)
  const depth=lock?32:cabin?12:Math.min(room.h,32)
  const ceiling=cabin?3.2:b.type==='STA'?7:b.type==='IN'?6.4:
    ['RES','MED','CIV','FOOD','LAB','OBS','OPS','CTRL','EVA','COM'].includes(b.type)?4.2:5.4
  let start=[0,1.62,Math.min(depth*.32,9),0]
  if(lock)start=[0,1.62,entry?(s.inside?-4:6):-10.8,0]
  if(b.type==='STA'&&[0,2].includes(n))start=[0,1.62,11,0]
  if(cabin){
    const index=Number(room.code.slice(-2))-1
    start=[3.2*(index%5-2),1.55,index<5?-4.85:4.85,index<5?Math.PI:0]
  }
  const blocked=new Set(s.fault.doors)
  const cores=['A','B'].filter(c=>s.fault.power!==c&&doorPath(p,id,p.prefix+'-'+c,blocked))
  const platform=b.type==='STA'&&[0,2].includes(n)
  return {b,p,room,id,role,n,entry,lock,cabin,bay,platform,width,depth,ceiling,start,cores,
    bounds:lock?[-5,5,-23,9]:[-width/2,width/2,-depth/2,depth/2],solids:[]}
}

export function addSolid(site,x,z,w,d) {
  site.solids.push([x-w/2,x+w/2,z-d/2,z+d/2])
}
export function clear(site,x,z,rx=.34,rz=rx) {
  const [l,r,a,b]=site.bounds
  return x-rx>l&&x+rx<r&&z-rz>a&&z+rz<b&&
    !site.solids.some(([x0,x1,z0,z1])=>x+rx>x0&&x-rx<x1&&z+rz>z0&&z-rz<z1)
}
export function move(site,pos,dx,dy,dz) {
  const count=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dz))/.12))
  for(let i=0;i<count;i++){
    if(clear(site,pos.x+dx/count,pos.z))pos.x+=dx/count
    if(clear(site,pos.x,pos.z+dz/count))pos.z+=dz/count
  }
  const top=site.lock?2.1:site.cabin?1.97:site.ceiling-1.05
  pos.y=Math.max(.76,Math.min(top,pos.y+dy))
}
export function gates(s,source={}) {
  const k=lockStatus(s)
  const hold=source.busy||s.fault.busy||s.fault.sensor||s.fault.obstacle||
    s.fault.doors?.some(d=>['F01-L02-D001','F01-L02-D002'].includes(d))
  return {outer:!!k.source&&!hold,inner:!!k.target&&!hold,
    label:s.fault.sensor?k.name:hold?'Dừng · kiểm tra tuyến và cửa':k.name}
}
// Explicit handovers never place a camera in a closing leaf. They share the
// exact state machine used by the atlas, including its pending occupant.
export function confirmLock(s,source,pos){
  if(s.paused||source.film||source.busy||s.fault.busy||s.fault.sensor||s.fault.obstacle)return false
  if(s.lock<2&&pos.z<.6||s.lock===2&&(pos.z>-.6||pos.z< -7.4)||
     s.lock===3&&(pos.z>-.6||pos.z< -7.4)||s.lock===4&&pos.z> -8.6)return false
  return stepLock(s)
}

export function journey(blocks,from,to,role,s){
  const j=route(blocks,from,to,role,s.fault)
  if(j.error)return j
  const waypoints=[from]
  for(const l of j.legs.slice(0,-1)){
    const b=blocks.get(l.to)
    waypoints.push(l.to+(b.type==='STA'?(role==='cargo'?'-L00':'-L02'):b.type==='RES'?(role==='cargo'?'-L00':'-L01'):''))
  }
  waypoints.push(to)
  return {...j,waypoints}
}
