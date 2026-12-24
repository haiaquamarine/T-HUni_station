import * as T from 'three'

// Staged foreground actors. Local +Z is forward. Feet alternate stance and swing.
export function cast(scene,index){
  const group=new T.Group(),poses=[],materials=new Map()
  scene.add(group)
  const ball=new T.SphereGeometry(.5,12,9)
  function actor(x,z,h,yaw,coat,skin,hair,seated=false){
    const body=new T.Group()
    body.rotation.y=yaw;body.scale.setScalar(h/1.73);group.add(body)
    function oval(color,w,d,l){
      if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.78}))
      const mesh=new T.Mesh(ball,materials.get(color))
      mesh.scale.set(w,d,l)
      body.add(mesh);return mesh
    }
    function segment(c,r){
      const m=oval(c,r,1,r)
      return (p,q)=>{
        const delta=q.clone().sub(p)
        m.scale.y=delta.length()+.066
        m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize())
        m.position.lerpVectors(p,q,.5)
      }
    }
    const torso=oval(coat,.455,.695,.316),head=oval(skin,.244,.32,.265)
    const cap=oval(hair,.266,.23,.285),pack=oval(0x253548,.35,.48,.23)
    const collar=oval(0xe2c085,.31,.11,.282)
    const limbs=[-1,1].map(s=>({
      s,thigh:segment(0x25334a,.179),leg:segment(0x25334a,.127),
      sleeve:segment(coat,.127),arm:segment(coat,.102),hand:oval(skin,.09,.122,.09),
      shoe:oval(0x171f26,.142,.128,.28),eye:oval(0x362a26,.027,.02,.021)
    }))
    const v=(...args)=>new T.Vector3(...args)
    poses.push(u=>{
      const travel=seated?0:u*2.2
      body.position.set(x+Math.sin(yaw)*travel,0,z+Math.cos(yaw)*travel)
      const cycles=travel/(1.36*h/1.73)
      const y=seated?.57:.905+.017*Math.cos(cycles*4*Math.PI)
      torso.position.set(0,y+.246,.015)
      head.position.set(0,y+.663,.031)
      cap.position.set(0,y+.748,-.002)
      collar.position.set(0,y+.511,0)
      pack.position.set(0,y+.26,-.164);pack.visible=!seated
      for(const a of limbs){
        const {s}=a,f=(cycles+(s>0?.5:0))%1
        const t=f*2,step=t<1?.34-.68*t:-.34+.68*(t-1)
        const hip=v(.102*s,y,0),ankle=v(.11*s,seated?.11:.108+.088*Math.max(0,-Math.sin(Math.PI*t)),seated?.46:step)
        const mid=hip.clone().lerp(ankle,.5)
        const reach=Math.sqrt(Math.max(0,.445**2-hip.distanceToSquared(ankle)/4))
        const knee=seated?v(.11*s,.55,.43):mid.add(v(0,ankle.z,hip.y-ankle.y).normalize().multiplyScalar(reach))
        a.thigh(hip,knee);a.leg(knee,ankle)
        a.shoe.position.set(ankle.x,ankle.y-.04,ankle.z+.045)
        const shoulder=v(.198*s,y+.43,0),elbow=v(.244*s,y+.15,seated?.126:-step*.44)
        const hand=v(.225*s,seated?.97:y-.087,seated?.4:.085-step*.74)
        a.sleeve(shoulder,elbow);a.arm(elbow,hand);a.hand.position.copy(hand)
        a.eye.position.set(.052*s,y+.67,.154)
      }
    })
  }
  if(index===1){
    actor(5.36,30.18,1.73,Math.PI/2,0xb96a35,0xbf7957,0x392623)
    actor(5.61,31.02,1.19,Math.PI/2,0x287d8c,0xe4b691,0x302220)
  }
  if(index===3){
    actor(13,15,1.71,-Math.PI/2,0x53769a,0xc88762,0x312220,true)
    actor(17,21,1.73,-Math.PI/2,0xe6ab52,0xe4b691,0x62432d,true)
  }
  return {count:poses.length,pose:u=>poses.forEach(f=>f(u)),dispose(){
    scene.remove(group);ball.dispose();materials.forEach(m=>m.dispose())
  }}
}
