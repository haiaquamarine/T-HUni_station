import {hullPoint} from '../../src/hull.js'
import {mass} from '../../src/engineering/budget.js'
import {ring,ids} from '../../src/city/plan.js'

function section(x,b){
  let inside=false,min=Infinity
  function point(i){
    const p=hullPoint(x/1000,2*Math.PI*i/720)
    return [p.y*1000-b.y,p.z*1000-b.z]
  }
  let [a,c]=point(0)
  for(let i=1;i<=720;i++){
    const [y,z]=point(i)
    if((z>0)!==(c>0)&&a>c*(y-a)/(z-c))inside=!inside
    const u=y-a,v=z-c
    const t=Math.max(0,Math.min(1,-(a*u+c*v)/(u*u+v*v)))
    min=Math.min(min,Math.hypot(a+u*t,c+v*t))
    a=y;c=z
  }
  return inside?min:-min
}

export function structure(blocks){
  const {radius:r,outer,width,rpm,massKg:m,rampSec}=ring
  const bounds=[...blocks.values()].map(b=>ids.includes(b.id)?{...b,dx:width,dy:2*outer,dz:2*outer}:b)
  const zones=bounds.filter(b=>ids.includes(b.id)).map(b=>{
    const margins=[]
    for(let x=b.x-width/2;x<=b.x+width/2;x+=10)margins.push(section(x,b)-240-outer)
    const conflicts=bounds.filter(q=>b!==q&&['x','y','z'].every(k=>
      Math.abs(b[k]-q[k])*2<b['d'+k]+q['d'+k])).map(q=>q.id)
    return {id:b.id,marginM:Math.floor(Math.min(...margins)),conflicts}
  })
  const w=rpm*Math.PI/30,I=m*r*r
  const states=[[1,1,'nominal'],[.5,.5,'spin-up'],[1,.5,'imbalance'],[1,1,'coast'],[0,0,'stop']]
    .map(([p,q,state])=>({state,deckP:p*p*w*w*r,deckM:q*q*w*w*r,headP:p*p*w*w*(r-2),
      coriolisP:2*p*w*1,radialN:m*p*p*w*w*r,pairJ:I*w*w*(p*p+q*q)/2,
      pairAngularMomentum:I*w*(p-q),torqueNmEach:state==='spin-up'?I*w/rampSec:0,
      tangential:state==='spin-up'?r*w/rampSec:0}))
  return {ring,shipKg:mass,zones,states}
}
