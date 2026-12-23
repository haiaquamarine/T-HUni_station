import { Vector3, CatmullRomCurve3, MathUtils } from 'three'
import { plant } from '../engineering/plant.js'
import { portState } from '../operations/port.js'

export const fps = 24
export const duration = 230
const v = xyz => new Vector3(...xyz)
const curve = points => new CatmullRomCurve3(points.map(v))
const titles = ['Xuất hiện','Lướt mũi','Chỉ huy','Đô thị','Cập bến','Bảo trì','Khởi động','Từ người ra toàn tàu','Quỹ đạo']
export const cuts = [0,15,35,55,85,115,135,155,200].map((start,i)=>({
  start,title:titles[i],index:i,
}))

export function sequence(deck) {
  const local = (...args)=>deck.world(...args).toArray()
  // Paths in km unless explicitly mapped through the maintenance deck.
  // Each entry holds camera rail, gaze rail, vertical FOV and exposure endpoints.
  const rails = [
    [[[-33,6,41],[-25,8,36],[-14,10,33]], [[-2,1,0],[0,1,0]], [23,25],[.42,1]],
    [[[-18,1,6],[-14,2,7],[-10,3,7]], [[-10,.5,0],[-7,2,0]], [33,40],[.97,1.04]],
    [[[-11,4,4],[-8,4.5,4],[-5,4.9,4]], [[-6.2,2.8,0],[-6,2.8,0]], [34,37],[1,1.05]],
    [[[-5,5,6],[0,5.6,5],[6,4.9,6]], [[-2.7,2,2],[1,2.7,2],[5,2,3]], [44,39],[1,1]],
    [[local(830,430,1670),local(480,260,490),local(234,42,-98)], null, [38,40],[1,1.12]],
    [[local(61,22,60),local(18,10,28),local(1,3,12)], [local(0,2,0),deck.faceTarget.toArray()], [40,34],[1.1,1]],
    [[[22,2,12],[21,1,6],[24,-1,-2]], [[10,0,2],[10,0,0]], [43,55],[1.05,.97]],
    [null,null,[37,28],[1,1]],
    [[[-17,10,34],[4,13,38],[30,7,27],[38,-3,1],[27,-6,-28]], [[0,.6,0],[0,.6,0]], [28,24],[1,.84]],
  ].map(([path,gaze,fov,ev])=>({path:path && curve(path),gaze:gaze && curve(gaze),fov,ev}))
  const initialOffset = deck.facePosition.clone().sub(deck.faceTarget)
  const out = new Vector3(-17,10,34).sub(new Vector3(0,.6,0))
  const direction = curve([initialOffset.clone().normalize().toArray(),
    v([.29,.29,1]).normalize().applyQuaternion(deck.group.quaternion).toArray(),
    v([0,.24,1]).normalize().toArray(),out.clone().normalize().toArray()])
  return seconds => {
    const t = MathUtils.clamp(seconds,0,duration)
    const shot = cuts.findLast(c=>c.start<=t)
    const i = shot.index, end = cuts[i+1]?.start ?? duration
    const u = MathUtils.smoothstep(t,shot.start,end)
    const {path,gaze,fov,ev} = rails[i]
    let position = path?.getPointAt(u), target = gaze?.getPointAt(u)
    const portTime = i===4 ? (t-85)+3 : (t+38)%60
    if (i===4) {
      const motion = portState(portTime)
      target = deck.world(160,9.3+motion.y,motion.z-961)
    }
    if (i===7) {
      // Constant change of scale in the body of the shot, eased at the ends.
      const r = initialOffset.length()*(out.length()/initialOffset.length())**u
      target = deck.faceTarget.clone().lerp(v([0,.6,0]),MathUtils.smoothstep(u,.79,1))
      position = target.clone().addScaledVector(direction.getPointAt(u).normalize(),r)
    }
    const drive = t < 135 ? .42 : t < 155 ? plant()(t-135,1).levels[0] : 1
    return {shot,position,target,up:v([0,1,0]),fov:MathUtils.lerp(...fov,u),
      exposure:MathUtils.lerp(...ev,u),focus:position.distanceTo(target),portTime,drive}
  }
}
