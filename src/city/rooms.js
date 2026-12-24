import {ink,white,edge,ice,amber,green} from '../interior/walk/kit.js'
import {staffOnly,homes} from './plan.js'

const oak=0xaa6943,cream=0xffe3ac,steel=0x485961,teal=0x229698,red=0xe16447

// Local coordinates across the storefront and in from the threshold.
export function room(k,v,tone,options){
  const {side:s,z,id}=v
  const X=d=>s*(9+d),Z=u=>z+s*u
  const part=fn=>(c,u,y,d,w,h,l)=>fn(c,X(d),y,Z(u),l,h,w)
  const box=part(k.box),soft=part(k.soft),lamp=part(k.lamp),pipe=part(k.pipe),orb=part(k.orb)
  const solid=(u,d,w,l)=>k.solid(X(d),Z(u),l,w)
  function block(c,u,d,w,h,l){
    box(c,u,h/2,d,w,h,l);solid(u,d,w,l)
  }
  const strip=(u,d,w,c=ice)=>lamp(c,u,3.81,d,w,.05,.13)
  function desk(u,d,w=2,h=.82){
    block(steel,u,d,w-.16,h-.1,.73)
    soft(oak,u,h,d,w,.12,.94)
    lamp(cream,u,h-.16,d-.38,w-.3,.034,.03)
  }
  function chair(u,d,c=teal){
    solid(u,d,.6,.62);pipe(steel,u,.25,d,.13,.5,.13)
    soft(c,u,.47,d,.62,.14,.56);soft(c,u,.76,d+.27,.62,.6,.13)
  }
  function screen(u,y,d,w,c=ice){
    box(ink,u,y,d,w,.58*w,.12)
    lamp(c,u,y,d-.065,w*.94,.51*w,.02)
    for(let j=0;j<4;j++)box(edge,u-.1*w,y+(.15-j*.09)*w,d-.08,w*(.55-j*.08),.023*w,.01)
  }
  function rack(u,d,w,mode){
    block(ink,u,d,w,2.45,.55)
    for(let j=0;j<5;j++){
      box(oak,u,.18+j*.45,d-.3,w,.055,.31)
      for(let a=0;a<10;a++){
        const c=[teal,cream,red,0x7b96bb,amber,0xbfd482][(a+j*3)%6]
        const x=u+w*((a+.5)/10-.5),y=.22+j*.45
        if(mode==='fruit')orb(c,x,y+.14,d-.35,.27,.27,.27)
        else box(mode==='parts'?steel:c,x,y+.15,d-.32,w*.087,.26+.09*(a%3===0),.19)
      }
    }
  }
  function bed(u,d,c=white){
    solid(u,d,1.4,2.4);soft(edge,u,.28,d,1.4,.48,2.4)
    soft(white,u,.6,d,1.38,.22,2.35);soft(c,u,.73,d+.4,1.4,.15,1.52)
    soft(cream,u,.8,d-.75,.93,.22,.45)
  }
  const locked=staffOnly.includes(id)||options.fault.service===id||
    (homes.includes(id)&&options.privateDoor)
  const accent=locked?red:tone
  block(steel,0,11.8,12,4,.36)
  block(edge,-5.93,5.8,.14,4,11.6)
  block(edge,5.93,5.8,.14,4,11.6)
  box(0x263849,0,4.02,5.8,12,.32,12)
  box(homes.includes(id)?0xa07e61:0x899697,0,.005,6,11.6,.009,11.5)
  for(let j=0;j<12;j++){
    box(edge,j-5.5,.012,6,.012,.002,11.5)
    box(edge,0,.012,.5+j,11.6,.002,.016)
  }
  for(const side of [-1,1]){
    for(let j=0;j<7;j++){
      const depth=1+j*1.58
      box(0x799296,side*5.84,2,depth,.03,3.18,1.54)
      box(0x364859,side*5.8,1.2,depth,.08,.1,1.56)
      lamp(cream,side*5.8,3.45,depth,.1,.072,1.45)
    }
    box(white,side*5.71,.07,6,.13,.14,11.5)
    lamp(cream,side*5.51,.028,6,.045,.02,11.5)
    lamp(cream,side*2.34,3.78,6,.14,.12,10)
    box(edge,side*2.34,3.79,6,.35,.08,10.1)
  }
  for(const u of [-4,4]){
    strip(u,3,3.2);strip(u,8,3.2)
    block(ink,u,0,4,.72,.46)
    solid(u,0,4,.28)
    k.glass(X(0),1.95,Z(u),4,2.5,1,0,-s*Math.PI/2)
    box(steel,u,3.5,0,4,.87,.4)
    for(const a of [-1.94,0,1.94]){
      box(edge,u+a,1.95,0,.09,2.6,.15)
      lamp(cream,u+a,1.94,-.09,.021,2.15,.025)
    }
    lamp(accent,u,.78,-.22,3.8,.033,.05)
    box(oak,u,1.95,11.57,3.5,3.8,.05)
  }
  for(const u of [-2,2]){
    block(steel,u,0,.26,3.35,.56)
    lamp(accent,u,1.8,-.3,.065,2.88,.06)
  }
  box(ink,0,3.57,0,4,.94,.55)
  if(!options.blind)k.sign(v.name,'0'+v.level.at(-1)+'   /   '+(locked?'KHÓA':'VÀNH '+options.d),
    X(-.31),3.54,z,3.8,.88,accent,-s*Math.PI/2)
  if(locked){
    solid(0,0,4,.24);box(red,0,1.04,0,4,.12,.16)
    if(homes.includes(id))block(steel,0,0,4,3.1,.2)
  }
  if(homes.includes(id)){
    // Offset partition shields the sleeping area from the street.
    block(oak,-.5,4.8,5,2.85,.22);screen(0,1.7,4.61,1.68)
    desk(-3.8,2);chair(-3.8,2.86)
    bed(-4.3,9,teal)
    if(id==='family'){
      desk(-1,2.4,1.4,.65);chair(-1,3.3,red)
      bed(-2.3,9,red);bed(-.3,9,0x466793);desk(3.8,2);chair(3.8,2.9)}
    block(white,4.4,9.6,2.5,2.6,.18)
    block(white,3.2,10.5,.17,2.6,1.9)
    pipe(ice,4.4,2.36,10.5,.54,.12,.54);pipe(white,5.14,.35,8.65,.78,.7,.78)
    block(steel,4.7,6.9,1.2,1.1,1.2)
    k.ring(ice,X(6.27),.62,Z(4.7),.75,.75,.75,0,-s*Math.PI/2)
    rack(-4.4,6.2,2)
    // Wash basin, sanitary compartment and sliding screen
    block(white,4.95,5.34,1.2,.84,.64)
    pipe(steel,5.32,1.02,5.34,.065,.36,.065)
    orb(ice,4.95,.86,5.34,.76,.13,.43)
    block(steel,3.96,8.1,.27,2.35,1.65)
    box(white,4.57,2.32,8.95,1.46,.09,.07)
    if(options.folded)box(cream,1,1,5.02,1.2,1,.09)
    else desk(1,5.52,1.4)
  }else if(id==='school'||id==='nursery'){
    screen(0,2,11.35,4.7,green)
    if(id==='school'){
      for(const d of [3,5.6,8.2])for(const u of [-3.2,0,3.2]){desk(u,d,1.6,.7);chair(u,d-.8)}
    }else{
      for(const u of [-3,3]){
        bed(u,8,amber)
        for(let i=0;i<5;i++){const d=2+i*.85;block([red,teal,cream][i%3],u,d,.78,.42+.16*i,.78)}
      }
      pipe(teal,0,.04,5,3.4,.03,3.4)
    }
  }else if(id==='library'||id==='market'||id==='depot'){
    for(const d of [5,8,11])for(const u of [-3.5,3.5])
      rack(u,d,3.6,id==='market'?'fruit':id==='library'?'books':'parts')
    desk(-3.2,2,3.4);screen(-3.3,1.3,2,.84);chair(3,2)
    if(id==='market'||id==='depot'){
      desk(0,10,2.6)
      box(white,0,2,11.5,2.4,2.9,.15)
      for(let j=0;j<10;j++)box(edge,0,1+j*.2,11.36,2.35,.08,.09)
      lamp(green,0,3.22,11.32,2.2,.08,.08)
    }
    if(id==='library'){desk(3,2.8);lamp(cream,0,3.7,5,1,.15,7)}
  }else if(id==='kitchen'||id==='repair'){
    for(const u of [-3.4,3.4]){
      desk(u,3,3.5,1);desk(u,7.5,3.5,1);rack(u,11,3.5,'parts')
      if(id==='kitchen'){
        box(steel,u,2.8,3,3.7,.5,1.4);pipe(steel,u,3.4,3,.8,1.2,.8)
        for(const dx of [-1,0,1]){pipe(amber,u+dx,1.1,3,.62,.08,.62);pipe(white,u+dx,1.35,3,.55,.45,.55)}
      }else{
        screen(u,1.65,3,1.25);box(amber,u+1,1.44,3,.12,.8,.2);box(amber,u+.76,1.85,3,.6,.15,.22)
      }
    }
    desk(-3.1,1.38,2.6)
  }else if(id==='dining'){
    for(const u of [-3,3])for(const d of [3,7]){
      desk(u,d);chair(u,d-1,red);chair(u,d+1,red)
      for(const du of [-.5,.5])pipe(cream,u+du,.9,d,.45,.04,.45)
      pipe(amber,u,2.95,d,.65,.32,.65);lamp(cream,u,2.77,d,.52,.05,.5)
    }
    desk(-4.38,1.7,1.62)
    for(let i=0;i<7;i++)box(white,-4.38,.92+i*.048,1.7,1.16,.034,.57)
    desk(0,10,7);screen(0,2,11.3,2.4);rack(4.6,11,1.6,'parts')
  }else if(id==='stage'){
    block(oak,0,9.6,10,.54,3.5)
    for(const s of [-1,1])for(let i=0;i<7;i++)pipe(0x8b283c,s*(3.1+i*.42),2.15,9,.58,3.65,.63)
    for(const d of [2.3,4.2,6.1])for(const u of [-4,-3,-2,2,3,4])chair(u,d,red)
    k.ring(amber,X(11.4),2.04,z,2.6,2.6,2.6,0,-s*Math.PI/2)
  }else if(id==='gym'){
    for(const u of [-3.8,3.8]){
      for(const d of [3,6,9]){
        block(ink,u,d,1.3,.2,2);box(steel,u,1,d+.75,.14,1.6,.18)
        screen(u,1.45,d+.7,.88,amber)
      }
      lamp(white,u/2,.03,6,.075,.02,10)
    }
    lamp(white,0,.035,6,3.8,.02,.08)
    k.ring(white,X(6),.04,z,2.6,2.6,.12,Math.PI/2)
  }else{
    if(id==='clinic'){
      for(const u of [-3.6,3.6]){
        bed(u,7,ice);screen(u,1.8,9,1.38);block(white,u,4.6,3.2,2.2,.12)
      }

    }else if(id==='counsel'){
      soft(teal,0,.56,8,3,1,1.2);solid(0,8,3,1.2);chair(2,6);rack(-3,10,3)
      block(oak,.3,4,4,2.45,.15)
    }else{
      desk(0,7,8);for(const u of [-3,0,3]){chair(u,8);screen(u,1.34,7,.96)}
      screen(0,2.3,11,3.2,id==='admin'?ice:green)
      if(id==='intake')bed(-4,4,white)
    }
    if(id==='clinic'||id==='intake'){
      lamp(red,0,2.35,11.25,.42,1.53,.07)
      lamp(red,0,2.35,11.25,1.52,.42,.07)
    }
    for(const u of [2,3,4])chair(u,2.4)
  }
}
