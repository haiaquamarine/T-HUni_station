import sections from './sections.json'
import {zones} from './layout.js'
import {stops} from './network.js'
export const colors={NAV:'#87bafa',CMD:'#8aacf7',HAB:'#6de4c0',AGR:'#b5d983',FRT:'#f7bd71',PWR:'#f3998c',TANK:'#c4a1ed',DRV:'#f6869d',KEEL:'#9db7d1'}
const label=(x,y,text,fill='#93acc1',size=13)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" fill="${fill}">${text}</text>`
const line=(x,y,x2,y2,color)=>`<line x1="${x}" x2="${x2}" y1="${y}" y2="${y2}" stroke="${color}"/>`
function svg(width,height,body,title) {
  return `<svg viewBox="0 0 ${width} ${height}" aria-label="${title}" xmlns="http://www.w3.org/2000/svg">
    <defs><pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M32 0H0V32" fill="none" stroke="#23364a" stroke-width=".7"/></pattern></defs>
    <rect width="100%" height="100%" fill="url(#grid)"/>${body}</svg>`
}
function marker(b,x,y,selected,hidden=false){
  const color=colors[b.zone]
  return `<g data-block="${b.id}" opacity="${hidden ? .1 : 1}" role="button" tabindex="${hidden?-1:0}" aria-label="${b.id} · ${b.name}">
    <title>${b.id} · ${b.name}</title><circle cx="${x}" cy="${y}" r="10" fill="transparent"/>
    ${selected?`<circle cx="${x}" cy="${y}" r="14" fill="none" stroke="#fff" stroke-width="2"/>`:''}
    <rect x="${x-5}" y="${y-5}" width="10" height="10" rx="${b.pressure==='V'?0:5}" fill="${color}" stroke="#081523"/>
    </g>`
}
export function overview(blocks,focus,zone,side,showRoute) {
  const X=x=>480+x*.035,Y=z=>280+z*.035
  const points=sections.profile.map(([x,z])=>[X(x),Y(z)])
  const hull=[...points,...points.toReversed().map(([x,y])=>[x,560-y])].join(' ')
  const nodes=[...blocks.values()]
  let body=`<polygon points="${hull}" fill="#112b3b" stroke="#47697e" stroke-width="2"/>`
  for(let i=-2;i<=2;i++){
    const x=X(i*5000)
    body+=line(x,35,x,525,'#243f52')+label(x,24,i*5+' km')
  }
  body+=line(24,280,936,280,'#5e8194')+label(55,257,'MŨI')+label(911,257,'ĐUÔI')+
    label(57,53,'−Z')+label(57,517,'+Z')
  for(const b of nodes) {
    const x=X(b.x),y=Y(b.z)
    if(b.type==='RES'||b.type==='FARM')body+=line(x,y,x,280,'#365463')
    if(['N01','C01','H3P','A2M','F01','F02','D2P','T2M','P2P','H71','H70','F04','F03'].includes(b.id)){
      const dy=['H71','C01','N01','H70'].includes(b.id)?-24:(b.z<0?-17:26)
      body+=label(x,y+dy,b.id,colors[b.zone],14)
    }
  }
  if(showRoute?.length)body+=`<polyline points="${showRoute.map(id=>{const b=blocks.get(id);return [X(b.x),Y(b.z)]}).join(' ')}" stroke="#ffcc7f" stroke-width="3" stroke-dasharray="7 4" fill="none"/>`
  for(const b of nodes.filter(b=>b!==focus)){
    const dim=zone&&zone!==b.zone||side&&Math.sign(b.z)!==Number(side)
    body+=marker(b,X(b.x),Y(b.z),false,dim)
  }
  body+=marker(focus,X(focus.x),Y(focus.z),true)
  return svg(960,560,body,'Hình chiếu X–Z, các chấm là tâm khối')
}
export const views=sections.views
export function section(blocks,index) {
  const {x,outline}=views[index]
  const X=z=>480+z*.065,Y=y=>250-y*.065
  const poly=outline.map(([z,y])=>[X(z),Y(y)]).join(' ')
  let body=`<polygon points="${poly}" fill="#173141" stroke="#6dddbb" stroke-width="2"/>`
  for(const tick of [-3000,-2000,-1000,0,1000,2000,3000]){
    body+=line(70,Y(tick),910,Y(tick),'#2a4559')+label(36,Y(tick)+4,tick+' m',undefined,12)
  }
  const hits=[...blocks.values()].filter(b=>Math.abs(b.x-x)<=b.dx/2)
  for(const b of hits){
    const u=X(b.z),v=Y(b.y),w=b.dz*.065,h=b.dy*.065
    body+=`<rect x="${u-w/2}" y="${v-h/2}" width="${w}" height="${h}" fill="${colors[b.zone]}"/>`
    body+=marker(b,u,v,false)+label(u,v+(b.y<0?30:-16),b.id,colors[b.zone],15)
  }
  return svg(960,465,body,'Mặt cắt Y–Z qua X = '+x)+'<p>'+hits.map(b=>b.id+' · '+b.name).join(' / ')+'</p>'
}
export function floor(p,selected,group,overlay=true) {
  const cluster=group&&p.aisles.find(a=>a.id.endsWith('-'+group))
  const scale=Math.min(836/(cluster?16:p.width),485/(cluster?12:p.height))
  const X=u=>480+(u-(cluster?cluster.u+8:p.width/2))*scale
  const Y=v=>285+(v-(cluster?cluster.v+2:p.height/2))*scale
  const rect=(u,v,w,h,attrs)=>`<rect x="${X(u)}" y="${Y(v)}" width="${w*scale}" height="${h*scale}" ${attrs}/>`
  let body=label(480,24,(cluster?'16 × 12':p.width+' × '+p.height)+' m    •    +X →    +Z ↓')
  if(!cluster)body+=rect(0,0,p.width,p.height,'fill="#142b3e" stroke="#6c889e"')
  if(p.rooms.length===250&&!cluster){
    for(const [u,v,name] of [[0,0,'A'],[110,90,'B']]){
      body+=rect(u,v,10,10,'fill="#edbc75"')+label(X(u+5),Y(v+5)+6,name,'#142b3e',18)
    }
    for(const a of p.aisles){
      const code=a.id.split('-').at(-1)
      body+=`<g data-cluster="${code}" role="button" tabindex="0" aria-label="Cụm ${code}">`+
        rect(a.u,a.v-4,16,12,`rx="3" fill="${selected?.code.startsWith(code)?'#ffc684':'#75dfbe'}"`)+
        label(X(a.u+8),Y(a.v+2)+5,code,'#10253a',16)+'</g>'
    }
  }else{
    for(const a of p.aisles)if(!cluster||cluster===a)
      body+=rect(a.u,a.v,a.w,a.h,'fill="#34566b"')
    for(const r of p.rooms){
      if(cluster&&!r.code.startsWith(group+'-'))continue
      const active=r.id===selected?.id
      const text=r.code.split('-').at(-1)
      const x=X(r.u+r.w/2), y=Y(r.v+r.h/2)
      const long=r.w*scale>r.label.length*8+12&&r.h*scale>50
      body+=`<g data-room="${r.id}" tabindex="0" role="button" aria-label="${r.id} · ${r.label}"><title>${r.label}</title>`+
        rect(r.u,r.v,r.w,r.h,`fill="${active?'#ffc684':'#18423f'}" stroke="${active?'#ffdeac':'#67caae'}" rx="3"`)+
        label(x,y+(long?-6:4),text,active?'#162230':'#c1fbe6',Math.min(17,r.w*scale/2.3,r.h*scale*.65))+
        (long?label(x,y+17,r.label,active?'#162230':'#cbdded',14):'')+'</g>'
    }
    if(overlay)for(const d of p.doors){
      if(cluster&&d.a!==cluster.id&&d.to!==cluster.id)continue
      const t=d.size/2
      body+=d.direction==='Z'?rect(d.u-t,d.v-1.7/scale,d.size,3.4/scale,'fill="#ffb864"'):
        rect(d.u-1.7/scale,d.v-t,3.4/scale,d.size,'fill="#ffb864"')
    }
    if(cluster)body+=label(480,291,'← Lõi A      •      Khoang chung      •      Lõi B →','#f6dab2',17)
  }
  return svg(960,560,body,'Mặt bằng '+p.prefix)
}
export function railway(blocks,journey,traffic,closed) {
  let body=''
  const X=x=>68+(x+7600)*.06
  const xs=stops.map(k=>X(blocks.get(k).x))
  for(const [i,track] of ['A','B','G'].entries()){
    const y=68+i*56
    const c=['#77e4c6','#83b9ff','#ffc57d'][i]
    body+=label(24,y+5,track,c,18)+line(xs[0],y,xs.at(-1),y,c)
    stops.forEach((k,j)=>{
      if(!i)body+=label(xs[j],j%2?43:22,k)
      body+=`<circle cx="${xs[j]}" cy="${y}" r="6" fill="${k===closed?'#ee7070':'#11253a'}" stroke="${c}" />`
    })
    for(const leg of journey.legs.filter(l=>l.track===track&&l.kind==='Đường tàu'))
      body+=`<path d="M${X(blocks.get(leg.from).x)} ${y} H${X(blocks.get(leg.to).x)}" stroke="${c}" stroke-width="6"/>`
    const train=traffic.trains[i]
    if(train?.open)body+=label(X(train.x),y-8,train.reverse?'◀':'▶',c,18)
    if(train&&!train.open)body+=label(480,y-9,'Gián đoạn','#ff9e94')
  }
  return svg(960,211,body,'Hai tuyến người và một tuyến hàng')
}
