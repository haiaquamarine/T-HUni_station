import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { finishes } from '../materials/finish.js'
import { dockFrame } from '../hull.js'

export const cycle = 60
export const phases = ['Chờ','Kiểm tra tuyến','Tiếp cận','Ghép nối','Xác nhận kín','Chuyển hàng','Đóng khóa','Rời bến']
export function portState(seconds) {
  const t = seconds % cycle
  const ramp = (a,b) => T.MathUtils.smoothstep(t,a,b)
  const travel = 1-ramp(6,23)+ramp(45,60)
  const seal = ramp(23,26)-ramp(42,45)
  const gate = ramp(28,30)-ramp(39,41)
  return {
    phase: phases[[3,6,23,26,28,39,45,60].findIndex(end=>t<end)],
    y: 65*(1-ramp(17,23)+ramp(45,51)), z: 780+1460*travel, seal, gate,
    transfer:ramp(30,34)-ramp(34,38), robot:ramp(7,24)-ramp(39,56),
  }
}

// Route reservation is exclusive after the check. A newly queued obstruction
// can block the next inbound flight, never teleport a ship already on final.
export function portClock(t,dt,blocked) {
  if (!blocked) return (t+dt)%cycle
  const untilCheck = t <= 5 ? 5-t : cycle+5-t
  return dt>=untilCheck ? 5 : (t+dt)%cycle
}

export function createPort() {
  const frame = dockFrame()
  const group = new T.Group()
  group.position.copy(frame.position)
  group.quaternion.copy(frame.quaternion)
  group.scale.setScalar(.001)
  const m = finishes()
  const lamp = color => new T.MeshBasicMaterial({color,toneMapped:false})
  m.teal = lamp(0x7ddbee)
  m.gold = lamp(0xffb960)
  m.signal = lamp(0x7befcd)
  const box = new T.BoxGeometry()
  const round = new RoundedBoxGeometry(1,1,1,1,.19)
  const sphere = new T.SphereGeometry(.5,24,14)
  const tube = new T.CylinderGeometry(.5,.5,1,20).rotateX(Math.PI/2)
  const batches = new Map()
  const part = (parent,mat,x,y,z,w,h,d,geo=box) => {
    const key = [parent.id,mat.id,geo.id].join('/')
    if (!batches.has(key)) batches.set(key,{parent,mat,geo,transforms:[]})
    batches.get(key).transforms.push(new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z))
  }
  function assembly(x,y,z) {
    const g = new T.Group()
    group.add(g)
    g.position.set(x,y,z)
    return g
  }
  const ground = -290.7
  // Distinct 60 m orbital tender, 21 m rescue launch and 160 m container tug.
  function vessel(x,y,z,length,paint,freight=false) {
    const g = assembly(x,y,z)
    g.scale.setScalar(length/60)
    const add = (...args)=>part(g,...args)
    add(m.carbon,0,8,0,12,9,56,round)
    add(paint,0,9,-14,13,10,31,sphere)
    add(m.port,0,12,-18,11,6,15,sphere)
    add(m.titanium,0,14,-12,7,2,7,round)
    add(m.carbide,0,9,22,14,11,14,round)
    for (const sign of [-1,1]) {
      add(m.nickel,sign*8,6,5,9,3,30,round)
      add(m.oxide,sign*11,7,12,6,6,32,tube)
      add(paint,sign*11,7,6,6.3,6.3,16,tube)
      add(m.blueing,sign*11,7,27,6.25,6.25,6,tube)
      add(m.teal,sign*11,7,30,4,4,.12,tube)
      for (const dz of [-13,16]) {
        add(m.tungsten,sign*5,2.5,dz,1.3,5,2)
        add(m.seal,sign*5,.5,dz,3,1,5,round)
      }
      for (let j=0;j<10;j++) add(j%3 ? m.gold:m.port,sign*6.02,10,-12+j*2.6,.3,.8,1.5)
      for (let j=0;j<5;j++) {
        add(j===3 ? m.stripe:m.steel,sign*11,7,16+1.8*j,6.4,6.4,.48,tube)
        add(freight && j%2 ? m.primer:paint,sign*3.3,14,-6+j*5.3,6,freight?8:3,4.9,round)
      }
    }
    return g
  }
  const shuttle = vessel(160,ground,780,60,m.ivory)
  shuttle.name = 'Tender'
  vessel(-148,ground,861,21,m.rescue)
  vessel(-448,-136,1360,160,m.ash,true)

  const pad = assembly(160,ground,780)
  for (const s of [-1,1]) {
    part(pad,m.zinc,5*s,-.33,0,4,.65,91)
    for (let i=0;i<13;i++) part(pad,m.signal,s*19,.24,-44+i*16,1,.45,4)
    // Vacuum freight lock on the apron. The large pressure doors stay closed.
    part(pad,m.carbon,s*8,8,-57,2,16,32)
    part(pad,m.stripe,s*8,8,-40,2,16,2)
    part(pad,m.nickel,s*12,14,-60,2,28,5)
  }
  part(pad,m.carbide,0,15,-57,17,2,32)
  part(pad,m.seal,0,7,-73,16,14,1)
  part(pad,m.zinc,0,27,-60,28,2,5)
  const crane = assembly(160,ground,720)
  part(crane,m.stripe,0,24,0,5,4,4)
  part(crane,m.copper,0,20,0,.3,6,.3)
  part(crane,m.rescue,0,17,0,3,1,2)
  const collar = assembly(160,ground,741)
  for (const side of [-1,1]) part(collar,m.felt,side*6,7,0,1,12,1)
  part(collar,m.felt,0,13,0,13,1,1)
  const gate = assembly(160,ground,741)
  part(gate,m.titanium,0,6,0,11,12,.6)
  part(gate,m.stripe,0,1,.36,11,.55,.12)
  const truck = assembly(160,ground,717)
  part(truck,m.carbon,0,1,0,4,2,9,round)
  part(truck,m.rescue,0,3.6,0,3.6,3.2,12)
  for (const s of [-1,1]) for (let j=0;j<9;j++)
    part(truck,m.titanium,s*1.8,3.6,-5+j*1.25,.14,3.2,.15)

  const bot = assembly(28,ground,890)
  Object.entries({crane,collar,gate,truck,bot}).forEach(([id,node])=>{ node.name=id })
  part(bot,m.stripe,0,1,0,1.7,2,2,round)
  part(bot,m.steel,0,2.2,0,.45,1,.45)
  part(bot,m.ivory,0,2.6,0,1.4,.8,.85,round)
  part(bot,m.teal,0,2.6,.43,1,.28,.12)
  for (const s of [-1,1]) {
    part(bot,m.boot,s*.85,.4,0,.5,.8,2.5,round)
    part(group,m.nickel,28+s*.85,ground-.24,864,.48,.48,142)
  }
  for (const {parent,mat,geo,transforms} of batches.values()) {
    const mesh = new T.InstancedMesh(geo,mat,transforms.length)
    transforms.forEach((matrix,i)=>mesh.setMatrixAt(i,matrix))
    mesh.receiveShadow = true
    parent.add(mesh)
  }

  // Regional signage is painted only when the apron is inspected.
  let plate
  function releaseSignage() {
    if (!plate) return
    group.remove(plate)
    plate.material.map.dispose()
    plate.material.dispose()
    plate.geometry.dispose()
    plate = null
  }
  function signage() {
    if (plate) return
    const canvas = document.createElement('canvas')
    canvas.width=1024
    canvas.height=256
    const ctx = canvas.getContext('2d')
    ctx.fillStyle='#252a2d'
    ctx.fillRect(0,0,1024,256)
    ctx.fillStyle='#e2c9a3'
    ctx.font='bold 134px monospace'
    ctx.fillText('TH / 07',70,165)
    ctx.fillStyle='#cb8041'
    ctx.transform(1,0,-.45,1,0,0)
    for (let x=760;x<=1050;x+=78) ctx.fillRect(x,32,39,190)
    const map = new T.CanvasTexture(canvas)
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 4
    plate = new T.Mesh(new T.PlaneGeometry(178,44.5),new T.MeshStandardMaterial({map}))
    plate.position.set(0,398,612)
    group.add(plate)
  }
  function display(seconds,blocked=false) {
    const p = portState(seconds)
    shuttle.position.set(160,ground+p.y,p.z)
    collar.scale.z = 1+10*p.seal
    collar.position.z = 740+collar.scale.z/2
    gate.scale.y = Math.max(.002,1-p.gate)
    gate.position.y = ground+12*(1-gate.scale.y)
    truck.position.z = 717+25*p.transfer
    crane.position.x = 152+16*p.transfer
    bot.position.z = 930-126*p.robot
    m.signal.color.setHex(blocked && seconds<=5 ? 0xff4d29 : p.seal===1 ? 0x7befcd : 0xffac42)
    return p.phase
  }
  return {group,display,signage,releaseSignage}
}
