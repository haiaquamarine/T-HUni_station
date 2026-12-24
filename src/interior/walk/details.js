import {ink,edge,panel,white,amber,ice,green,red} from './kit.js'
import {crate,door} from './structure.js'
import {chain,telemetry,budget} from '../world.js'
import {station} from '../network.js'

function cabin(k,p){
  const {soft,box,lamp,sign,pipe,solid}=k
  const active=Number(p.room.code.slice(-2))-1
  const side=active<5?-1:1
  const x=3.2*(active%5-2)
  for(let i=0;i<10;i++){
    const u=3.2*(i%5-2),z=i<5?-2:2
    const reverse=i>=5
    for(const dir of [-1,1]){
      soft(0xc7b79f,u+dir*1.1,1.6,z,1,3.2,.14)
      solid(u+dir*1.1,z,1,.16)
    }
    box(edge,u,2.73,z,1.32,.94,.15)
    door(k,u,z,1.2,i===active,'R'+String(i+1).padStart(2,'0'),'',reverse,green,2.12)
    if(i!==active)continue
    for(const dir of [-1,1]){
      const wall=x+dir*1.6
      box(0xcbbca7,wall,1.6,side*4,.14,3.2,4)
      solid(wall,side*4,.14,4)
      pipe(amber,wall-dir*.15,1.05,side*4,.052,3.64,.052,Math.PI/2)
      lamp(0xffe1ad,wall-dir*.1,2.65,side*4,.06,.08,3.85)
    }
  }
  // Restrained sleeping bag and two straps on the wall. Clear the centreline.
  soft(ink,x-1.35,1.31,side*4,.3,2.38,1)
  soft(0x59929c,x-1.14,1.22,side*4,.32,1.94,.82)
  soft(white,x-1.1,2.08,side*4,.3,.42,.72)
  for(const y of [.68,1.56])box(edge,x-.96,y,side*4,.085,.11,.94)
  solid(x-1.2,side*4,.62,1.08)
  soft(0xa55e33,x+1.15,.89,side*4,.68,.1,1.5)
  soft(ink,x+1.39,1.44,side*4,.1,.71,1.22)
  sign(p.room.code,'HAB  /  '+p.p.prefix,x+1.32,1.46,side*4,1.12,.6,green,-Math.PI/2)
  solid(x+1.2,side*4,.79,1.55)
  for(let j=-1;j<=1;j++){
    box(edge,x+j*.85,1.3,side*5.74,.8,2.4,.27)
    soft(white,x+j*.85,1.32,side*5.57,.73,2.29,.11)
    box(ink,x+j*.85+.19,1.38,side*5.5,.08,.26,.05)
  }
  solid(x,side*5.74,2.6,.57)
  for(const dir of [-1,1]){
    const c=dir<0?'A':'B'
    const linked=p.cores.includes(c)
    sign((dir<0?'▲ A':'● B')+'   /   '+station[p.b.id],linked?'LỐI CHUYỂN':'ĐÓNG',dir*7.68,1.87,0,2.78,.92,linked?green:red,-dir*Math.PI/2)
    for(const j of [-1,1])lamp(linked?green:red,dir*7.64,1.45,j*1.46,.1,2.6,.07)
    box(edge,dir*7.8,1.45,0,.19,2.9,3.12)
    solid(dir*7.8,0,.31,3.12)
    box(0x98633d,dir*4.8,.9,0,1.8,.13,.78)
    pipe(edge,dir*4.8,.45,0,.24,.9,.24)
    for(const off of [-.67,0,.67])pipe(white,dir*4.8+off,.98,0,.18,.035,.18)
    solid(dir*4.8,0,1.8,.85)
  }
}

function person(k,x,z,color){
  const {orb,pipe,soft,box,solid}=k
  for(const s of [-1,1]){
    pipe(edge,x+s*.115,.49,z,.184,.82,.19,0,0,s*.04)
    soft(ink,x+s*.14,.087,z+.035,.2,.16,.31)
    pipe(color,x+s*.265,1.175,z,.146,.54,.15,0,0,s*.065)
    orb(ink,x+s*.29,.867,z,.155,.205,.15)
  }
  soft(color,x,1.206,z,.465,.62,.335)
  box(ink,x,.973,z,.48,.086,.36)
  box(white,x+.11,1.36,z+.175,.12,.068,.015)
  pipe(edge,x,1.526,z,.214,.12,.214)
  orb(white,x,1.66,z,.304,.338,.31)
  orb(ink,x,1.672,z+.07,.29,.19,.24)
  solid(x,z,.65,.43)
}
function seat(k,x,z,desk=true){
  const {pipe,soft,box,solid,lamp}=k
  pipe(edge,x,.25,z,.18,.5,.18)
  pipe(ink,x,.05,z,.6,.09,.6)
  soft(0x334a60,x,.52,z,.65,.17,.68)
  soft(0x284055,x,.91,z+.29,.65,.82,.17,-.1)
  for(const d of [-1,1]){
    box(panel,x+d*.319,.67,z,.054,.31,.055)
    soft(ink,x+d*.319,.84,z,.085,.07,.55)
    box(amber,x+d*.16,1.03,z+.39,.04,.5,.032,-.1)
  }
  if(desk){
    soft(panel,x,.873,z-.74,1.32,.11,.58)
    box(edge,x,.43,z-.8,.52,.85,.27)
    soft(ink,x,1.156,z-.89,.99,.5,.08,-.21)
    for(let i=0;i<3;i++)lamp(i?ice:green,x-.15+i*.042,1.045+.075*i,z-.818,.52-.1*i,.023,.02)
  }
  solid(x,z-(desk ? .3 : 0),desk?1.36:.77,desk?1.6:.83)
}
function display(k,site,s,x,y,z,w,h){
  const {b}=site
  const stale=s.fault.signal&&!s.backup
  const title=(b.type==='OBS'?'OBS-2':b.type==='COM'?'COM':'BRG')+'  /  '+(stale?'ẢNH LƯU':'MÔ PHỎNG')
  k.screen('sensor',x,y,z,w,h,(g,W,H)=>{
    g.fillStyle='#06101c';g.fillRect(0,0,W,H)
    for(let i=1;i<=220;i++){
      g.fillStyle=i%3?'#506a82':'#c8e9ff'
      g.fillRect(i*247.3%W,i*i*19.36%H,i%13?1:2,1.5)
    }
    const r=H*.34,cx=W*.48,cy=H*.51
    const glow=g.createRadialGradient(cx-r*.7,cy-r*.62,2,cx,cy,r)
    for(const [n,color] of [[0,'#d0f7ff'],[.27,'#519ec0'],[.75,'#0a2742'],[1,'#09162a']])glow.addColorStop(n,color)
    g.fillStyle=glow;g.beginPath();g.arc(cx,cy,r,0,2*Math.PI);g.fill()
    g.strokeStyle='#61d0ee';g.lineWidth=1.4;g.stroke()
    for(let i=1;i<=3;i++){
      g.beginPath();g.ellipse(cx,cy,r*(1.5+i*.38),r*.54,-.18,0,Math.PI*2);g.stroke()
    }
    g.fillStyle=stale?'#ffb764':'#88f6f2';g.font='bold 21px monospace'
    g.fillText(title,20,32);g.fillText('T + '+s.lastData+' s',W-180,32)
    g.fillText((s.backup?'C02':'C01')+'   /   '+b.id,20,H-18)
    for(let i=0;i<12;i++)g.fillRect(W-144+i*10,H-17,6,-8-i)
  })
}

function control(k,site,s){
  const {box,soft,ring,solid,lamp,pipe}=k
  const {width:w,depth:d,bounds:[,,a],ceiling:h}=site
  const size=Math.min(w*.62,12)
  box(ink,0,h*.53,a+.22,size+.36,h*.79,.26)
  display(k,site,s,0,h*.53,a+.37,size,h*.71)
  solid(0,a+.28,size+.42,.6)
  const spread=Math.min(1,w/16,d/19)
  const bridge=site.b.type==='BRG'&&site.n===5&&site.room.code==='R01'
  const count=spread>.78?5:2
  for(const dir of [-1,1]){
    for(let i=0;i<count;i++){
      const col=i%2,row=Math.floor(i/2)
      seat(k,dir*((bridge?3.95:2.65)+col*2.45)*spread,(-5+row*4)*spread)
    }
    for(let i=0;i<3;i++){
      const x=dir*(w/2-.76)
      box(edge,x,1.58,a+2+i*1.5,.7,3.14,1.22)
      lamp(ice,x-dir*.366,1.66,a+2+i*1.5,.04,1.8,.068)
      solid(x,a+2+i*1.5,.8,1.25)
    }
  }
  if(spread>.72){
    const z=1.5
    const half=bridge?3:2.085
    soft(edge,0,.53,z,half*2-.4,.92,bridge?2.78:2.06)
    soft(ink,0,1.07,z,half*2,.21,bridge?3:2.29)
    if(bridge){
      const shift=Math.floor(s.seconds/28800)%3
      for(const dir of [-1,1])person(k,dir*2.22,-.78,(dir>0)===Boolean(shift%2)?amber:ice)
      k.sign('C01    /    CA 0'+(shift+1),'BÀN ĐIỀU HÀNH',0,.62,2.91,2.15,.57)
    }
    for(const r of [.58,1.25,2.12])ring(ice,0,1.19,z,r,r*.76,.16,-Math.PI/2)
    for(let i=-6;i<=6;i++)lamp(green,i*.245,1.205,z,.09,.03,.09)
    for(const dir of [-1,1])pipe(amber,dir*(half+.06),1.14,z,.059,bridge?3:2.5,.059,Math.PI/2)
    solid(0,z,half*2+.2,bridge?3.1:2.5)
  }
}

function ward(k,site){
  const {box,soft,pipe,sign,solid,lamp}=k
  for(const dir of [-1,1])for(let i=0;i<3;i++){
    const x=dir*Math.min(site.width*.29,4.2),z=4-i*5
    soft(white,x,.68,z,.9,.32,2.4)
    soft(0x538991,x,.89,z,.8,.16,2.34)
    soft(white,x,1.01,z-.84,.68,.15,.48)
    box(ink,x,.39,z,.42,.52,1.55)
    for(const j of [-1,1]){
      box(edge,x,.99,z+j*.42,.84,.07,.12)
      pipe(panel,x+j*.45,1.08,z,.05,2.4,.05,Math.PI/2)
    }
    soft(panel,x,1.24,z-1.48,1.67,2.47,.33)
    sign('H  /  0'+(i+1),'THEO DÕI',x,1.73,z-1.29,1.25,.58)
    lamp(ice,x,2.35,z-1.22,1.52,.04,.08)
    solid(x,z-.22,1.72,2.89)
  }
}

function greenhouse(k,site,s){
  const {box,soft,lamp,orb,pipe,solid,sign}=k
  if(site.b.id==='A1P'){
    k.glass(2.22,1.86,-.8,20.6,3.7,1,0,-Math.PI/2)
    for(let i=0;i<=4;i++)box(edge,2.22,1.86,9.55-i*5.18,.09,3.72,.09)
    for(const y of [.16,1.03,3.56])box(panel,2.22,y,-.8,.1,.064,20.72)
    for(let i=0;i<64;i++)lamp(ice,2.21,1.15,9.4-i*.32,.014,.023,.18)
    sign('A1P   /   02','QUAN SÁT',2.16,2.32,4.78,1.4,.43,green,-Math.PI/2)
    solid(2.22,-.8,.1,20.72)
  }
  for(const dir of [-1,1])for(let row=0;row<4;row++){
    const x=dir*3.4,z=7-row*5.2
    for(const j of [-1,1])for(const t of [-1,1])
      box(panel,x+.94*j,1.78,z+t*2.4,.082,3.56,.082)
    for(let level=0;level<3;level++){
      const y=.52+level*1.08
      soft(edge,x,y,z,1.92,.25,4.85)
      lamp(0xffe2bf,x,y+.86,z,1.54,.05,4.6)
      pipe(ice,x-dir*.97,y,z,.074,5.2,.074,Math.PI/2)
      for(let i=0;i<14;i++){
        const u=x+(i%2?-.42:.42),v=z+Math.floor(i/2)*.644-1.93
        for(let j=-1;j<=1;j++)
          k.leaf([0x629847,0x33744d,0x97be62][(i+level+j+1)%3],u+j*.14,y+.39,v,.245,.58,.11,j*.18,i*1.63,j*.79)
        for(const dir of [-1,1])k.leaf(0x46834a,u,y+.33,v+dir*.16,.27,.5,.095,dir*1.02,i*.28,0)
      }
    }
    sign(site.b.id+' · '+(row+1),budget(s.population,s.fault).crops+' m²',x,2.68,z+2.48,1.42,.46)
    solid(x,z,2.04,4.99)
  }
}

function machinery(k,site,s,source){
  const {b,n,width:w,depth:d,ceiling:h}=site
  const {box,orb,pipe,ring,soft,lamp,solid,sign,tone}=k
  const rear=-d/2
  const drive=b.zone==='DRV'&&b.id!=='D30'
  const tanks=b.type==='TK'||b.type==='WAT'
  if(drive){
    const half=b.id.endsWith('P')?'P':'M'
    const banks=telemetry(s,source).filter(o=>o.side===half)
    for(const [i,o] of banks.entries()){
      const x=(i%2?1:-1)*2.75,y=i<2?3.78:1.44
      const active=source.hot||source.offline===o.bank-1?red:ice
      const z=rear+2
      soft(ink,x,y,z,5.37,2.26,.51)
      sign('D'+o.bank+'  /  '+o.status,'MẠCH GIÁM SÁT',x,y+.68,z+.4,3.74,.66,active)
      for(let j=-1;j<=1;j++){
        const u=x+j*1.52
        pipe(edge,u,y-.33,z+.47,1.27,.75,1.27,Math.PI/2)
        ring(active,u,y-.33,z+.86,1.08,1.08,.5)
        pipe(ink,u,y-.33,z+.91,.84,.15,.84,Math.PI/2)
        for(let m=0;m<6;m++)orb(panel,u+.33*Math.cos(m*Math.PI/3),y-.33+.33*Math.sin(m*Math.PI/3),z+1,.08,.08,.06)
      }
      solid(x,z+.4,5.4,1.4)
    }
  }
  if(b.type==='HT'){
    for(const side of [-1,1]){
      for(let i=0;i<4;i++){
        const z=rear+5+i*5
        const x=side*3.52
        pipe(edge,x,1.44,z,.98,2.88,.98)
        for(let j=0;j<11;j++)pipe(j%2?panel:ink,x,.42+j*.206,z,1.37,.088,1.37)
        pipe(side<0?amber:ice,x,2.98,z,.28,5.08,.28,Math.PI/2)
        sign(side<0?'CẤP':'HỒI',b.id,x,1.63,z+.73,1.18,.53)
        solid(x,z,1.52,1.52)
      }
    }
  }
  if(b.zone==='NAV'||b.type==='ROB'){
    const z=rear+2.3
    for(let i=0;i<5;i++){
      pipe(i%2?ink:panel,0,2.53,z+i*.32,3.64-i*.38,.44,3.64-i*.38,Math.PI/2)
      ring(i%2?ice:panel,0,2.53,z+i*.32+.24,3.54-i*.38,3.54-i*.38,.45)
    }
    orb(0x255983,0,2.53,z+1.56,1.65,1.65,.46)
    solid(0,z+.8,3.8,2.3)
  }
  for(const side of [-1,1]){
    const x=side*Math.min(7,w*.32)
    for(let i=0;i<Math.min(5,Math.floor(d/5));i++){
      const z=rear+3+i*5
      if(tanks){
        pipe(panel,x,2.38,z,3.2,2.54,3.2)
        orb(panel,x,3.65,z,3.2,1.65,3.2)
        orb(edge,x,1.1,z,3.2,1.61,3.2)
        for(let j=0;j<3;j++)pipe(j===1?tone:ink,x,1.34+j*.96,z,3.35,.18,3.35)
        solid(x,z,3.36,3.4)
      }else{
        soft(edge,x,h*.45,z,2.6,h*.88,3.8)
        soft(ink,x,h*.46,z+1.86,2.24,h*.69,.17)
        const heat=b.type==='HT'
        for(let j=0;j<11;j++){
          box(j%3?panel:edge,x,h*.22+j*.18,z+1.99,2.12,.096,.17)
          lamp(heat?amber:tone,x-.84,h*.22+j*.18,z+2.09,.22,.049,.012)
        }
        sign(b.id+'  /  '+(i+1),heat?'HỒI NHIỆT':site.p.level.title,x,h*.72,z+2.02,2.05,.6)
        solid(x,z,2.8,4.2)
      }
    }
    for(let i=0;i<3;i++){
      const u=x-side*(2.2+i*.28)
      pipe([edge,amber,ice][i],u,h-.72,rear+d/2,.23,d,.23,Math.PI/2)
      for(let j=0;j<d;j+=3)pipe(ink,u,h-.72,rear+j,.29,.1,.29,Math.PI/2)
    }
    box(ink,side*1.12,.035,0,.13,.062,d)
  }
  if(!drive&&b.zone!=='NAV'&&b.type!=='ROB')
    sign(b.id+'  /  '+site.p.level.code,b.pressure==='V'?'ROBOT    •    RAY THÁO':'ĐIỀU ĐỘ',0,h*.54,rear+.18,5,1.28)
}

function logistics(k,p,s){
  const {solid,box,pipe,sign,lamp}=k
  const active=chain[s.lot]===p.b.id?'AG-01':
    (s.returnDone?'F05':'F03')===p.b.id?'RT-01':null
  const x=Math.min(4.1,p.width*.33)
  const count=Math.max(1,Math.floor((p.depth-2)/3.75))
  for(let i=0;i<count;i++)for(const side of [-1,1]){
    const z=-p.depth/2+2.4+i*3.75,u=side*x
    for(const m of [-1,1])box(edge,u+m*1.44,1.85,z,.13,3.7,2.88)
    for(let j=0;j<2;j++){
      box(panel,u,.085+j*1.65,z,3,.14,2.92)
      for(const m of [-1,1])crate(k,u+m*.68,.2+j*1.65,z,1.24,
        (i+j+m)%3?0x607280:amber)
    }
    solid(u,z,3.12,3.02)
    if(!i||i===Math.floor(count*.72))
      sign(active||p.b.id,p.p.level.title,u,2.32,z+1.56,2.6,.83)
  }
  for(const d of [-1,1])pipe(amber,d*1.2,.06,0,.07,p.depth,.07,Math.PI/2)
  if(p.b.type==='FAB'){
    box(edge,0,4,-3,x*2,.48,.56)
    pipe(amber,0,3.13,-3,.52,1.44,.52)
    lamp(ice,0,2.34,-3,.55,.14,.53)
    solid(0,-3,.6,.6)
  }
}

function publicRoom(k,p,s){
  const {box,sign,soft,solid,lamp}=k
  const {n,b,room,width:w,depth:d}=p
  const school=b.type==='RES'&&n===6||b.type==='CIV'&&n>=2&&n<=4
  const refuge=b.type==='RES'&&n===9
  const shut=refuge&&b.id==='H3P'&&s.fault.refuge&&room.code==='R01'
  sign(shut?'ĐÓNG':room.label,refuge?'TRÚ TẠM   /   600':p.p.prefix,0,2.34,-d/2+.22,Math.min(w*.64,6),1.27,shut?red:k.tone)
  for(const side of [-1,1]){
    const x=side*Math.min(w*.31,4)
    if(school){
      for(let i=0;i<3;i++)for(let j=0;j<2;j++)seat(k,x+side*(j-.5)*1.58,-1.65+1.95*i,true)
    }else{
      for(let i=0;i<Math.max(1,Math.floor(d/5));i++){
        const z=-d/2+2.45+i*5
        if(refuge){
          for(let j=0;j<3;j++){
            soft(edge,x,.51+j*1.07,z,1.46,.29,3.2)
            soft(white,x,.73+j*1.07,z,1.29,.18,2.7)
          }
          solid(x,z,1.55,3.38)
        }else{
          soft(0x9a6242,x,.89,z,1.2,.17,2)
          box(edge,x,.44,z,.52,.87,1.14)
          solid(x,z,1.23,2)
          for(const j of [-1,1])seat(k,x,z+j*1.52,false)
          lamp(0xffdda5,x,3.06,z,.8,.08,1.6)
          box(edge,x,3.57,z,.05,1,.056)
        }
      }
    }
  }
}

export function furnish(k,p,s,source,t){
  const {b,n}=p
  const type=b.type
  if(p.lock){
    person(k,-2.75,-15,amber)
    return
  }
  if(p.cabin)return cabin(k,p)
  const lot=chain[s.lot]===b.id
  if(lot&&(type==='FARM'||p.platform&&n===0)){
    const z=type==='FARM'?-1:7
    crate(k,-1.5,0,z,.87,amber)
    k.sign('AG-01','A2M  /  H3P',-1.5,.43,z+.49,.77,.28)
    k.solid(-1.5,z,.94,.94)
  }
  if(p.platform){
    if(n!==0)for(let i=0;i<Math.min(5,1+Math.floor(t.queue/35));i++)person(k,-5+i*2.3,5,i%2?amber:panel)
    return
  }
  if(type==='STA'&&n===1)return machinery(k,p,s,source)
  if(type==='MED'||type==='RES'&&n===8)ward(k,p)
  else if(type==='FARM'&&n>=1&&n<=4)greenhouse(k,p,s)
  else if(['BRG','OPS','COM','OBS','CTRL','LAB'].includes(type)||type==='EVA'&&n>=2)control(k,p,s)
  else if(b.pressure==='V'||type==='WAT'||type==='FARM')machinery(k,p,s,source)
  else if(type==='RES'&&n===0||['DEP','RET','FAB','EVA','FOOD'].includes(type)||type==='IN'&&n!==2)
    logistics(k,p,s)
  else publicRoom(k,p,s)
  if(type==='STA'&&n===3){
    for(const dir of [-1,1])door(k,dir*3,-p.depth/2+.4,2.4,false,dir<0?'▲  A':'●  B','L02',false,k.tone)
  }
  if(type==='RES'&&n===1){
    for(let i=0;i<Math.floor(t.districts.find(o=>o.id===b.id).present/300);i++)
      person(k,1.72,4-i*3,i%2?0x48a3a6:amber)
  }
  if(type==='RES'&&n===7&&chain[s.lot]===b.id){
    crate(k,-1.67,0,-2,.89)
    k.sign('AG-01','A51 → BẾP',-1.67,.51,-1.51,.78,.29)
    k.solid(-1.67,-2,.9,.9)
  }
}
