import {ink,edge,panel,white,amber,ice,green,red} from './kit.js'
import {gates} from './spatial.js'

export function shell(k,site) {
  const {box,soft,pipe,lamp,shine,sign,tone}=k
  const {b,n,bounds:[l,r,a,d],width:w,depth,ceiling:h}=site
  const mid=(a+d)/2, warm=b.zone==='HAB'
  const skin=warm?0xd7cfbc:b.zone==='FRT'?0x78848d:0x9fadb7
  k.floor()
  box(ink,0,h+.1,mid,w,.2,depth)
  for(const s of [-1,1]){
    box(ink,s*(r+.1),h/2,mid,.2,h,depth)
    box(edge,0,h/2,s<0?a-.12:d+.12,w,h,.24)
    for(let x=l+1;x<=r;x+=2){
      soft(skin,x,h*.48,s<0?a:d,1.94,h-.5,.12)
    }
    box(edge,s*(r-.08),.26,mid,.16,.52,depth)
    const rail=s*Math.min(1.75,w*.27)
    box(ink,rail,.004,mid,.26,.008,depth)
    lamp(tone,rail,.011,mid,.036,.006,depth)
    for(let z=a+1;z<d;z+=2)for(let i=0;i<3;i++)
      box(white,rail+s*.16,.011,z+i*.115,.11,.008,.054)
  }
  const bays=Math.ceil(depth/4),pitch=depth/bays
  for(let i=0;i<bays;i++){
    const z=a+pitch*(i+.5)
    const beam=site.cabin ? .36:Math.min(1.15,h*.18)
    box(panel,0,h-.07,z,w-.6,.12,pitch-.14)
    box(ink,0,h-.16,z,Math.min(2.15,w*.24),.14,pitch)
    for(let j=-2;j<=2;j++)box(edge,0,h-.26,z+j*.13,Math.min(1.5,w*.2),.11,.066)
    for(const s of [-1,1]){
      const x=s*(r-.12)
      soft(skin,x,h*.49,z,.17,h-.76,pitch-.12)
      box(edge,x-s*.075,h*.6,z,.07,.095,pitch)
      box(edge,x-s*.075,.68,z,.07,.04,pitch)
      box(ink,x-s*.04,h*.5,z-pitch/2,.32,h,.26)
      if(!site.cabin){
        pipe(s>0?amber:panel,x-s*.17,1.06,z,.07,pitch-.16,.07,Math.PI/2)
        for(const t of [-1,1])box(edge,x-s*.115,1.06,z+t*(pitch/2-.25),.23,.1,.08)
        box(edge,x-s*.085,1.82,z,.06,.9,1.2)
        for(let j=-3;j<=3;j++)box(ink,x-s*.12,1.82+j*.092,z,.04,.045,1)
      }
      box(edge,x-s*beam*.48,h-beam*.5,z,beam*1.44,.18,pitch-.1,0,0,s*Math.PI/4)
      for(let j=0;j<3;j++)
        pipe(j===1?tone:edge,s*(r-beam-.45-j*.21),h-.32,z,.15,pitch,.15,Math.PI/2)
      const strip=s*w*.18
      box(ink,strip,h-.22,z,.56,.18,pitch-.09)
      lamp(0xf0faff,strip,h-.326,z,.34,.036,pitch-.48)
      shine(ice,strip,h-.37,z,1.6,pitch*1.8,Math.PI/2)
      shine(ice,strip,.022,z,1.9,pitch*1.6,-Math.PI/2)
      lamp(tone,x-s*.22,h*.66,z-pitch/2,.06,h*.34,.078)
      shine(tone,x-s*.28,h*.66,z-pitch/2,1.1,h*.8,0,-s*Math.PI/2)
    }
  }
  if(!site.lock&&!site.cabin){
    const tag=b.pressure==='V'?'ROBOT   /   V':b.id+'    /    '+site.p.level.code
    sign(tag,site.p.level.title,0,h-.98,d-.12,Math.min(w*.7,4),.92,tone,Math.PI)
  }
}

export function door(k,x,z,width,open,title,sub,reverse=false,color=amber,h=2.55){
  const {box,soft,lamp,sign,solid}=k
  const s=reverse?-1:1
  const half=width/2
  for(const i of [-1,1]){
    const side=x+i*(half+.14)
    box(ink,side,h/2,z,.28,h,.44)
    soft(panel,side,h/2,z+s*.22,.21,h-.08,.12)
    lamp(open?green:color,side,h*.64,z+s*.3,.055,h*.58,.04)
    box(ink,side,.25,z+s*.32,.26,.46,.08)
    for(let j=0;j<4;j++)box(color,side,.14+j*.079,z+s*.37,.18,.04,.025,0,0,-.18)
    if(!open){
      box(edge,x+i*width*.25,h/2,z,width*.5-.008,h,.14)
      for(const y of [.6,1.75])soft(panel,x+i*width*.25,y,z+s*.08,width*.42,1,.042)
      box(ink,x+i*width*.25,1.4,z+s*.12,width*.5,.22,.042)
      lamp(color,x+i*width*.25,1.39,z+s*.16,width*.22,.027,.02)
    }
  }
  if(!open)solid(x,z,width,.34)
  box(ink,x,h+.14,z,width+.64,.3,.46)
  lamp(open?green:color,x,h+.12,z+s*.24,width,.06,.04)
  box(ink,x,.013,z,width,.026,.4)
  if(title)sign(title,sub,x,h+.59,z+s*.25,width+.6,.61,color,reverse?Math.PI:0)
}

export function crate(k,x,y,z,w,c=amber){
  const {box,soft}=k
  soft(c,x,y+w*.43,z,w,w*.86,w)
  for(const s of [-1,1]){
    box(ink,x+s*w*.34,y+w*.43,z,w*.075,w*.9,w*1.02)
    box(edge,x,y+w*(s>0?.82:.07),z,w*1.02,w*.078,w*1.04)
  }
  box(white,x,y+w*.53,z+w*.504,w*.32,w*.23,.015)
  for(let i=0;i<5;i++)box(ink,x+(i-2)*.04*w,y+w*.54,z+w*.52,.021*w,w*.14,.012)
}

export function dock(k,site,s,source){
  const {box,soft,lamp,sign,solid,pipe,shine}=k
  const state=gates(s,source)
  for(const [z,open,title] of [[0,state.outer,'TH / 07'],[-8,state.inner,'K10   ↑']]){
    for(const side of [-1,1]){
      const x=3.1*side
      solid(x,z,3.8,.42)
      box(ink,x,3.2,z,3.8,6.4,.4)
      soft(panel,x,2.15,z+.2,3.16,3.9,.2)
      box(edge,x,2.3,z+.34,2.85,2.84,.12)
      box(ink,x,2.25,z+.41,2.46,2.31,.1)
      for(let j=0;j<6;j++)box(0x445461,x,1.4+j*.32,z+.51,2.28,.21,.15)
      box(amber,x,1.03,z+.63,2.82,.13,.12)
      pipe(amber,x,1.26,z+.76,.073,2.92,.073,0,0,Math.PI/2)
      solid(x,z+.45,2.94,.8)
      sign(side<0?'A   /   07':'TH–07',side<0?'NHÁNH A':'KHOANG KÍN',x,3.4,z+.63,1.68,.68)
    }
    box(edge,0,4.5,z,3.3,3.92,.4)
    box(ink,0,4.28,z+.32,7.65,1.08,.24)
    sign(title,z===0?'F01    /    TIẾP NHẬN':'SẢNH    /    GA NỘI BỘ',0,4.28,z+.46,4.4,.99)
    door(k,0,z,2.4,open,open?'MỞ':'DỪNG',state.label,false,open?green:red)
  }
  // End of the surveyed sector. The lift is a separate, labelled transfer.
  const blocked=!site.cores.includes('A')||s.fault.closed==='K10'
  door(k,0,-22.6,2.4,false,'▲ K10','TRỤC NÂNG A',false,blocked?red:ice)
  sign('07      /      K10','ĐỔI TUYẾN    •    A',0,4.72,-22.55,6.6,1.48)
  for(const side of [-1,1]){
    for(let i=0;i<3;i++){
      crate(k,side*3.8,0,-20+i*1.7,1.32,i===0?amber:edge)
      solid(side*3.8,-20+i*1.7,1.42,1.45)
    }
    box(ink,side*4.54,2,-13.3,.4,3.4,5)
    for(let j=0;j<5;j++){
      const z=-15+j*.86
      lamp(ice,side*4.32,2.24,z,.08,1.78,.8)
      box(edge,side*4.16,2.56,z,.08,.067,.84)
      shine(ice,side*4.05,2.1,z,2,3,0,-side*Math.PI/2)
    }
    solid(side*4.46,-13.3,.82,5)
    for(let i=0;i<4;i++)lamp(amber,side*.25,.021,-11-i*2,.62,.015,.065,0,-side*.45)
    sign(side>0?'K10 →':'← K10','L02  •  07',side*4.1,1.22,-13.3,2,.55,amber,-side*Math.PI/2)
  }
  if(s.fault.obstacle){crate(k,0,0,.92,1.25);solid(0,.92,1.32,1.32)}
}

export function station(k,site,s,t,track){
  const {b,n,bounds:[l,r,a,d]}=site
  const {box,soft,lamp,pipe,sign,solid,shine}=k
  const line=n===0?'G':track==='B'?'B':'A'
  const symbol={G:'■ G',A:'▲ A',B:'● B'}[line]
  const c=line==='G'?amber:line==='B'?0x95baff:green
  const train=t.trains.find(o=>o.line===line)
  const live=train?train.open:s.fault.power!=='G'
  const dx=train?(train.reverse?-1:1)*Math.min(10,Math.max(-10,(train.elapsed-15)*.8)):0
  const index=Number(b.id.slice(1))
  const at=i=>i<0||i>12?'CUỐI TUYẾN':'K'+String(i).padStart(2,'0')
  sign(b.id+'   /   '+symbol,at(index-1)+'  ←  −X    +X  →  '+at(index+1),0,4.15,3.29,5,1.25,c)
  box(ink,0,4.15,3.21,5.2,1.45,.15)
  solid(0,-6,2*r,18)
  for(const x of [-2.2,2.2])pipe(edge,x,5.8,3.21,.07,2.4,.07)
  for(const z of [-1.8,.1]){
    box(ink,0,.12,z,2*r,.24,.29)
    box(panel,0,.27,z,2*r,.06,.13)
  }
  for(let i=-10;i<=10;i++)box(edge,i,.04,-.85,.29,.08,3.2)
  box(edge,0,.1,3.14,2*r,.2,.45)
  lamp(c,0,.21,3.14,2*r,.028,.087)
  box(amber,0,.02,3.62,2*r,.032,.12)
  for(let i=-10;i<=10;i+=2){
    box(ink,i,1.67,3,.145,3.35,.16)
    lamp(c,i,1.75,3.1,.06,.47,.03)
    box(edge,i,1.07,3.05,2,.12,.12)
    box(edge,i,3.28,3,2,.14,.19)
  }
  if(live){
    for(let i=-2;i<=2;i++){
      const x=i*8+dx
      if(Math.abs(x)>15)continue
      soft(white,x,1.98,-.81,7.86,3.32,3.24)
      box(ink,x,2.05,.82,7.75,1.44,.1)
      for(let j=-2;j<=2;j++){
        const u=x+j*1.42
        if(j===0){
          soft(edge,u,1.76,.89,1.28,2.54,.14)
          lamp(c,u,2.08,.97,.89,.76,.015)
          box(ink,u,1.78,.986,.05,2.52,.05)
        }else {
          soft(0x346177,u,2.09,.89,1.17,.97,.074)
          lamp(ice,u,2.5,.94,.94,.05,.02)
          box(ink,u,1.79,.94,.85,.27,.06)
        }
      }
      lamp(c,x,1.25,.89,7.6,.064,.04)
      box(ink,x,.52,-.75,7.1,.68,2.55)
    }
  }
  for(const side of [-1,1]){
    const x=side*7.6
    box(edge,x,3.5,6,.86,7,.92)
    soft(panel,x,1.8,6,1.05,3.6,1.07)
    sign(b.id,live?'TRẠM DỪNG':'GIÁN ĐOẠN',x,2.13,6.56,1,.7,c)
    solid(x,6,1.06,1.08)
    for(let j=0;j<3;j++){
      const u=side*(4+j*1.15)
      soft(ink,u,.49,10,.96,.22,.74)
      soft(edge,u,.95,10.28,.96,.86,.19)
      box(panel,u,.25,10,.2,.5,.36)
      solid(u,10,.96,.85)
    }
    shine(c,x,2.45,6.64,1.8,2)
  }
  // Scale check for the waiting/stretcher bay, 4 × 6 m.
  for(const x of [-2,2]){
    box(white,x,.018,12,.04,.03,6)
    box(ink,x,1.69,14.6,.18,3.38,2.7)
    soft(panel,x,1.68,13.25,.26,3.36,.34)
    lamp(ice,x,1.56,13.055,.082,2.55,.05)
    solid(x,14.6,.27,2.83)
  }
  box(edge,0,3.36,14.6,4.26,.19,2.7)
  sign('L03    ↑   /   G    ↓','TRỤC NÂNG    •    '+b.id,0,3.04,13.09,3.54,.53,c,Math.PI)
  door(k,0,d-.39,2.4,false,'K10'===b.id?'F01   /   07':'L03','TRỤC NÂNG',true,c)
}
