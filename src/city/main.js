import csv from '../../docs/interior/LOCATIONS.csv?raw'
import {route} from '../interior/network.js'
import {locations} from '../interior/layout.js'
import {districts,ids,scenarios,places,at,shops,venues,homes,time,openAt,demand,legacyHome} from './plan.js'
import {population,census,reserve,exchange} from './people.js'
import {board,itinerary,position} from './travel.js'
import {collect,batch,flow,transact,distribution} from './supply.js'
import {fresh,restore} from './session.js'
import {createView,phase} from './scene.js'
import style from './style.css?inline'

document.head.appendChild(document.createElement('style')).textContent=style
const $=id=>document.getElementById(id)
const release=$('app').dataset.release==='16'
const mode=release&&new URLSearchParams(location.search).get('quality')==='eco'?'eco':'standard'
const blocks=locations(csv)
const tabs=['Bản đồ','Cư dân','Dịch vụ','Đi tàu','Hàng hóa','Tùy chọn']
const icons=['M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15',
  'M3 21v-2a6 6 0 0 1 12 0v2M9 3a4 4 0 1 0 .01 0M16 4a4 4 0 0 1 0 8m1 2q5 1 4 7',
  'M3 9l2-6h14l2 6q-2 6-6 1-3 5-6 0-4 5-6-1M5 12v9h14v-9M10 21v-6h4v6',
  'M5 17V6q0-3 7-3t7 3v11zM5 11h14M8 14h1m6 0h1M8 17l-4 5m12-5 4 5M5 20h14',
  'M12 2L2 7v10l10 5 10-5V7zM2 7l10 5 10-5M12 12v10M7 5l10 5v4',
  'M3 6h4m4 0h10M3 12h12m4 0h2M3 18h7m4 0h7M7 4h4v4H7zm8 6h4v4h-4zm-5 6h4v4h-4z']
const icon=p=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg>`
const button=(id,label,active=false)=>`<button data-do="${id}" class="${active?'active':''}">${label}</button>`
const pick=(id,items,value,label)=>`<select id="${id}" aria-label="${label}">${items.map(([v,n])=>
  `<option value="${v}" ${v===value?'selected':''}>${n}</option>`).join('')}</select>`
const row=(...a)=>'<div class="row">'+a.join('')+'</div>'
const data=obj=>'<dl>'+Object.entries(obj).map(([k,v])=>`<dt>${k}</dt><dd>${v}</dd>`).join('')+'</dl>'
const districtOptions=districts.map(q=>[q.id,q.id+' · '+q.name])
const storage='thuni.city.s12.v1'
let s=fresh(),people=population(s.n),view,stats,tab=-1,playing=false,trip=null,to='H4M',assist=false
let toast,timer,stage='',lastCrowd={x:0,z:0},service='dining'
$('app').innerHTML=`<canvas id="city" aria-label="Phố 3D"></canvas>
<header>${icon('M2 12l10-9 10 9-10 9zM4 12h16M12 3v18M6 8l12 8M6 16l12-8')}
<div class="brand"><strong>T-HUni</strong><em>MK.IV / SPACE CITY</em></div>
${pick('district',districtOptions,s.d,'Chuyển nhanh tới khu')}
<div class="push"><span id="clock"></span><span id="phase"></span></div>
${button('play','▶')}${button('hour','+1 h')}${button('next','Đổi sáng')}
</header>
<div id="notice" role="status" hidden></div><aside id="drawer" hidden></aside>
<div id="hint">WASD để đi · Kéo để nhìn · M mở bản đồ · Esc đóng</div>
<footer><div id="label"></div><nav>${tabs.map((t,i)=>button('tab'+i,icon(icons[i])+t)).join('')}</nav>
<div id="pad">${['↶','↑','↷','←','↓','→'].map((v,i)=>`<button data-key="${['q','w','e','a','s','d'][i]}">${v}</button>`).join('')}</div></footer>`
const nav=[...document.querySelectorAll('nav button')]
const play=document.querySelector('[data-do="play"]')
const offline=location.protocol==='file:'
const links=import.meta.env.DEV?row('<a href="index.html" target="_blank" rel="noopener">Mk.II + III ↗</a>'):row(...[['Mk.II + III','THUni-Offline.html','index.html'],['Atlas','THUni-Interior-2D.html','interior.html'],
  ['Đi bộ III','THUni-Interior-3D.html','interior-3d.html']].map(([label,file,web])=>
  `<a target="_blank" rel="noopener" href="${offline?file:web}">${label} ↗</a>`))
function note(message){
  clearTimeout(toast);$('notice').textContent=message;$('notice').hidden=false
  toast=setTimeout(()=>$('notice').hidden=true,3600)
}
function pause(){
  clearInterval(timer);playing=false;play.textContent='▶';play.title='Chạy 1 phút mỗi giây'
}
function focus(id){
  if(!at(id)||view&&!view.jump(id)){note('Lối đang bị chặn');return}
  s.focus=id
  if(venues[id])service=id
  panel(view?-1:0);crowd();label()
}
function label(){
  const p=at(s.focus),district=districts.find(q=>q.id===s.d)
  $('label').innerHTML=`<span class="eyebrow">${s.d} / ${district.focus} · ${district.station}</span>
    <h1>${s.blind?'Vành cư trú':p.name}</h1><small>${!view?'Bản đồ 2D':s.fault.closed===s.d?'Khu cô lập':
      s.outage?'Ánh sáng dự phòng':'Vành quay giả định  ·  1,25 vòng/phút'}</small>`
}
let crowdKey
function crowd(){
  if(!view)return
  lastCrowd={...view.pos}
  const eligible=people.filter(p=>p.d===s.d&&['travelling','park','gate','queue'].includes(stats.positions.get(p.id)))
  const key=[stage,view.pos.x,view.pos.z,...eligible.map(p=>p.id)].join(',')
  if(!release||key!==crowdKey)view.residents(eligible)
  crowdKey=key
}
function refresh(rebuild=false){
  const next=[s.d,phase(s.t),s.outage,s.blind,s.privateDoor,s.folded,s.fault.block,s.fault.service].join('|')
  stats=census(people,s.t,s.fault,s.book)
  if(view&&(stage!==next||rebuild)){view.build(s);stage=next;crowdKey=null}
  $('district').value=s.d
  $('clock').textContent=time(s.t)
  $('phase').textContent='Ngày '+(1+Math.floor(s.t/1440))+' · '+phase(s.t)
  $('city').style.filter=s.gray?'grayscale(1)':''
  crowd();view?.draw();label();panel(tab)
}
function map(){
  const btn=p=>button('visit-'+p.id,p.name+(s.fault.service===p.id?' ×':''),p.id===s.focus)
  const rows=Array.from({length:8},(_,i)=>shops.slice(i*2,i*2+2)).reverse()
  const cross=id=>'<div class="full row">'+btn(at(id))+'</div>'
  return `<p>${s.d} / V · Chọn điểm để chuyển nhanh. Đi bộ dọc đường giữa, rẽ hai bên để vào phòng. Bếp và kho chỉ cho kíp trực.</p>
  <div class="map">${rows.map((r,i)=>(i===2?cross('park'):i===4?cross('plaza'):'')+r.map(btn).join('')).join('')}${cross('station')}</div>
  <small>Trên là −Z · Mỗi hàng cách 12 m · Ga A/B ở +Z</small>
  ${row(button('block',s.fault.block?'Mở đường':'Chặn nửa đường'),button('return','Về quảng trường'))}
  ${links}`
}
const names={unplaced:'Chưa có nhà',queue:'Chờ',refuge:'Trú tạm',gate:'Đưa đón',travelling:'Đang đi',trapped:'Kẹt'}
function residents(){
  const local=stats.byDistrict[s.d],p=people.find(p=>p.d===s.d&&p.i===373)
  const family=people.filter(q=>q.house===p.house)
  const info=demand(s.n)
  return pick('scale',scenarios.map(n=>[n,n.toLocaleString('vi')+' người']),s.n,'Dân số')+
    data({'Có chỗ / toàn tàu':info.housed,'Chưa có giường':info.waiting,'Thiếu ghế học / khu':info.missingPerDistrict.school,'Thiếu nhà trẻ / khu':info.missingPerDistrict.nursery,
      'Thiếu suất trưa / khu':info.missingPerDistrict.lunch})+
    '<h3>Hộ '+p.house+' · '+time(s.t)+'</h3><small>'+legacyHome(s.d)+'</small>'+
    data(Object.fromEntries(family.map(q=>[q.id+' · '+q.age,at(stats.positions.get(q.id))?.name||names[stats.positions.get(q.id)]||'Ca trực · '+at(stats.positions.get(q.id).slice(5)).name])))+
    row(...[7,12,22].map(h=>button('time-'+h,h+':00')))+
    '<h3>Trong khu '+s.d+'</h3>'+data(Object.fromEntries(Object.entries(local).map(([k,v])=>[at(k)?.name||names[k]||'Ca trực · '+at(k.slice(5)).name,v])))+
    row(button('swap','Đổi hai ô đơn'),button('isolate','Cô lập khu',s.fault.closed===s.d))+
    '<small>'+people.filter(q=>q.d===s.d&&[6,7].includes(q.i)).map(q=>q.id+' → '+q.bed).join('<br>')+'</small>'
}
function services(){
  const v=venues[service],p=people.find(p=>p.d===s.d&&p.i===374)
  const hospital=route(blocks,s.d,'H70','aid',s.fault)
  const referral=['clinic','intake','counsel'].includes(v.id)?
    '<h3>Chuyển tuyến H70</h3><p>'+(hospital.error?'Không có tuyến. Giữ tại điểm tiếp nhận.':
    [s.d,...hospital.legs.map(l=>l.to)].join(' → ')+' · '+hospital.metres+' m liên khối. Chưa đo quay cáng.')+
    '</p>'+row(button('k05','Khóa K05',s.fault.closed==='K05')):''
  return pick('service',shops.map(q=>[q.id,q.name]),v.id,'Địa điểm')+
    data({'Đối chiếu':s.d+'-L'+v.level,'Giờ tàu':time(v.open)+' – '+(v.close===1440?'24:00':time(v.close)),
      'Mỗi lượt':v.cap+' '+v.unit,'Thời lượng':v.slot+' phút','Đang ở đây':stats.byDistrict[s.d][v.id]||0,
      'Trạng thái':openAt(v,s.t)&&s.fault.service!==v.id?'Đang mở':'Đóng'})+
    row(button('visit-'+v.id,'Đến cửa'),button('serviceClose','Khóa dịch vụ',s.fault.service===v.id))+
    (homes.includes(v.id)?row(button('privateDoor','Cửa riêng',s.privateDoor),button('folded',s.folded?'Mở bàn':'Gấp bàn')):
    `<p>Thử nhận chỗ cho ${p.id} lúc ${time(s.t)}. Chỗ đã đặt có ưu tiên so với lịch tự động.</p>
    ${row(button('book','Nhận chỗ'),button('leave','Rời sớm'),button('exit','Đóng một cửa rạp',s.fault.exit))}`)+
    referral+(v.id==='dining'?row(button('collect','Nhận 1 kg từ AG-01')):'')+
    '<h3>Lượt vừa ghi</h3>'+s.book.slice(-4).reverse().map(b=>`<p>${b.who} · ${venues[b.id].name} · ${time(b.start)}–${time(b.end)}</p>`).join('')
}
function travel(){
  const r=trip||itinerary(blocks,s.d,to,s.t,s.fault,'resident',assist)
  const now=trip?position(trip,trip.depart+trip.elapsed):null
  return `<p>Từ ${legacyHome(s.d)}. Chọn cùng khu để đi L06. Mô phỏng theo chặng, chuyển cảnh ở đích.</p>
    <div class="rail">${districts.filter(q=>q.direction===1).map(q=>{
      const pair=q.id.slice(0,2)
      const active=r.segments?.some(l=>[l.from,l.to].includes(q.station))
      return '<span class="'+(active?'stop':'')+'">'+pair+'P<br><b>'+q.station+'</b><br>'+pair+'M</span>'
    }).join('')}</div>
    ${pick('target',districtOptions,to,'Ga đích')}
    ${row(...[['A','Mất A'],['edge','Đứt A K04–05'],['closed','Khóa đích'],['jam','Kẹt cửa'],['assist','Hỗ trợ']].map(([k,v])=>button('fault-'+k,v,k==='assist'?assist:k==='A'?s.fault.power==='A':!!s.fault[k])))}
    ${r.error?'<p class="warn">'+r.error+'</p>':data({'Di chuyển':r.moving+' s','Chờ và cửa':r.waiting+' s','Đổi':r.transfer+' s','Tổng':r.seconds+' s'})+
      (trip?`<b>${now.leg.kind} ${now.leg.track} · ${now.leg.from} → ${now.leg.to}</b>
      <div class="meter"><div style="width:${now.progress*100}%"></div></div>
      <p>Trên phương tiện ${now.onBoard} · Chờ lượt sau ${now.queue}</p>
      ${row(button('tick','+10 s'),button('leg','Tiếp chặng'),button('end','Tới đích'),button('cancel','Quay lại'))}`:
      row(button('board','Đi nhóm 15 người')))+
      r.segments.map(l=>`<small>${l.kind} ${l.track} · ${l.from} → ${l.to} · ${l.end-l.start}s</small><br>`).join('')}`
}
function goods(){
  const b=s.lot,step=flow[b.log.length],day=distribution(s.n,s.event,s.fault.absent?3:0).find(q=>q.d===s.d)
  return `<h3>AG-01 · A2M → A51 → H3P → F04</h3><p>100 kg · ${b.quality} · Giờ tàu ${time(s.t)}</p>
  ${data(Object.fromEntries(Object.entries(b.stock).filter(([,q])=>q).map(([k,q])=>[k,q+' kg'])))}
  ${row(b.quality==='cách ly'||!step?button('batch','Lô thử mới'):button('send',s.t<b.due?'Đợi '+(b.due-s.t)+' phút':step[3]),
  b.log.length===3&&b.quality==='chờ'?button('reject','Loại lô'):'')}
  ${row(button('G','Mất G',s.fault.power==='G'),button('absent','Thiếu kíp',s.fault.absent))}
  ${b.log.slice(-3).map(l=>`<p>${time(l.t)} · ${l.label} · ${l.kg} kg<br><small>${l.worker} · ${l.via.join(' → ')}</small></p>`).join('')}
  <hr><h3>Thử cấp suất ngày · ${s.d}</h3>
  <small>Bài thử riêng, tồn đầu 1.050 suất. Sự kiện thêm 180 suất tại H3P.</small>
  ${data({'Người trực':day.staff,'Còn':day.remaining,'Thiếu':day.short})}
  ${button('event','Sự kiện H3P',s.event)}`
}
function options(){
  return `<h3>Khung cảnh</h3>${row(button('outage','Dự phòng',s.outage),button('blind','Che biển',s.blind),button('gray','Ảnh xám',s.gray))}
  ${row(button('resetFault','Gỡ các sự cố'),button('return','Về quảng trường'))}
  <h3>Phiên mô phỏng</h3><p>Lưu giờ, điểm đến, hộ, lịch đặt và lô hàng trong trình duyệt. Khi nạp sẽ trở về góc chuẩn của điểm đến.</p>
  ${row(button('save','Lưu'),button('load','Nạp'),button('retry','Tải lại 3D'))}
  <h3>Trình xem cũ</h3>${links}
  <p>Khi dùng ngoại tuyến, giải nén cả gói để mở các trang kèm theo.</p>
  <small>Mk.IV · ${release?'S16':'S12'} · Hình học mẫu. Màn trời nhân tạo. Chưa đủ dữ liệu để xác nhận khả năng tự chủ dài hạn.</small>`
}
function panel(i){
  const y=i===tab?$('drawer').scrollTop:0
  tab=i
  nav.forEach((b,j)=>b.classList.toggle('active',j===i))
  $('drawer').hidden=i<0
  if(i<0)return
  $('drawer').innerHTML=row('<h2>'+tabs[i]+'</h2>','<button class="close" data-do="close" aria-label="Đóng">×</button>')+
    [map,residents,services,travel,goods,options][i]()
  $('drawer').scrollTop=y
}
function abort(){
  if(!trip)return
  Object.assign(view?.pos||{},trip.origin);view?.step(0,0,0,0)
  trip=null;note('Đã trả về điểm xuất phát')
}
function act(key){
  if(key.startsWith('tab'))return panel(tab===+key.at(-1)?-1:+key.at(-1))
  if(key==='close')return panel(-1)
  if(trip&&!['leg','end','tick'].includes(key))abort()
  if(key==='cancel'){panel(3);return}
  if(key.startsWith('visit-'))return focus(key.slice(6))
  if(key==='return')return focus('plaza')
  if(key==='retry'){
    if(view){refresh(true);return note('Đã dựng lại khu')}
    try{sessionStorage.setItem(storage,JSON.stringify(s));location.reload()}
    catch{note('Hãy lưu trước khi tải lại')}
    return
  }
  if(key==='play'){
    if(playing)return pause()
    playing=true;play.textContent='Ⅱ';play.title='Tạm dừng'
    timer=setInterval(()=>{s.t++;refresh()},1000)
    return
  }
  if(key==='hour')s.t+=60
  if(key==='next'||key.startsWith('time-')){
    const h=key==='next'?([6,12,18,22].find(h=>h*60>s.t%1440)||6):+key.slice(5)
    s.t+=(1440+h*60-s.t%1440)%1440
  }
  if(['outage','blind','gray','folded','privateDoor','event'].includes(key))s[key]=!s[key]
  if(['block','absent','exit'].includes(key))s.fault[key]=!s.fault[key]
  if(key==='k05')s.fault.closed=s.fault.closed==='K05'?null:'K05'
  if(key==='isolate')s.fault.closed=s.fault.closed===s.d?null:s.d
  if(key==='serviceClose')s.fault.service=s.fault.service===service?null:service
  if(key==='resetFault'){s.fault={};s.outage=false}
  if(key==='G'||key==='fault-A')s.fault.power=s.fault.power===key.at(-1)?null:key.at(-1)
  if(key==='fault-assist')assist=!assist
  if(key==='fault-edge')s.fault.edge=s.fault.edge?null:'A-K04-K05'
  if(key==='fault-jam')s.fault.jam=!s.fault.jam
  if(key==='fault-closed')s.fault.closed=s.fault.closed===to?null:to
  if(key==='board'){
    pause()
    const r=itinerary(blocks,s.d,to,s.t,s.fault,'resident',assist)
    if(r.error)return note(r.error)
    trip={...board(r,15),elapsed:0,origin:{...view?.pos}}
  }
  if(key==='end'||key==='leg'||key==='tick'){
    const now=position(trip,trip.depart+trip.elapsed)
    trip.elapsed=key==='end'?trip.seconds:Math.min(now.leg.end-trip.depart,key==='tick'?trip.elapsed+10:Infinity)
    s.t=Math.floor((trip.depart+trip.elapsed)/60)
    if(trip.elapsed>=trip.seconds){
      const dest=to===s.d?'school':'station'
      s.t=Math.ceil((trip.depart+trip.elapsed)/60)
      s.d=to;note('Đến '+to+' · '+trip.aboard+' xuống · '+trip.queue+' chờ tại gốc')
      trip=null;refresh();return focus(dest)
    }
  }
  if(key==='book'||key==='leave'){
    const who=people.find(p=>p.d===s.d&&p.i===374).id
    if(key==='leave'){
      const b=s.book.find(b=>b.who===who&&b.start<=s.t&&s.t<b.end)
      if(b){b.end=s.t;note('Đã rời '+venues[b.id].name)}else note('Không có lượt đang dùng')
    }else note(reserve(s.book,{id:service,d:s.d,who,start:s.t,exit:s.fault.exit,
      closed:s.fault.service===service||s.fault.closed===s.d}))
  }
  if(key==='swap'){
    const pair=[s.d+'-0007',s.d+'-0008']
    if(exchange(people,...pair)){s.swaps.push(pair);note('Đã đổi hai ô đơn')}
  }
  if(key==='batch')s.lot=batch()
  if(key==='collect'){
    const who=s.d+'-0375'
    const result=collect(s.lot,{who,d:s.d,t:s.t,fault:s.fault})
    note(result)
  }
  if(key==='send'||key==='reject'){
    const b=s.lot
    if(s.t<b.due)s.t=b.due
    else {
      const worker=people.find(p=>p.d==='H3P'&&stats.positions.get(p.id)==='work-depot')
      note(transact(blocks,b,{key:'tx'+b.log.length,t:s.t,worker:worker?.id,
        fault:s.fault,reject:key==='reject'}))
    }
  }
  if(key==='save'||key==='load'){
    pause()
    try{
      if(key==='save'){localStorage.setItem(storage,JSON.stringify(s));note('Đã lưu trên máy')}
      else{
        const raw=localStorage.getItem(storage)
        if(!raw)return note('Chưa có bản lưu')
        ;({s,people}=restore(blocks,raw))
        refresh(true);view?.jump(s.focus);note('Đã nạp')
      }
    }catch{note('Không thể đọc hoặc ghi. Phiên hiện tại vẫn được giữ.')}
  }
  refresh()
}
document.addEventListener('click',e=>{
  const key=e.target.closest('[data-do]')?.dataset.do
  if(key)act(key)
  if(e.target.closest('a'))pause()
})
document.addEventListener('change',e=>{
  if(!e.target.closest('#app'))return
  const {id,value}=e.target
  abort()
  if(id==='district'){s.d=value;s.focus='plaza';view?.jump('plaza');refresh();panel(view?-1:0);return}
  if(id==='scale'){
    pause()
    s.n=+value;people=population(s.n,s.seed)
    for(const pair of s.swaps)exchange(people,...pair)
  }
  if(id==='target')to=value
  if(id==='service')service=value
  refresh()
})
const keys=new Set()
window.addEventListener('keydown',e=>{
  if(e.key==='Escape')return panel(-1)
  if(e.target.tagName==='SELECT')return
  if(e.key.toLowerCase()==='m'&&!e.repeat)return act('tab0')
  keys.add(e.key.toLowerCase())
})
window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()))
window.addEventListener('blur',()=>keys.clear())
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
const canvas=$('city')
let drag
document.addEventListener('pointerdown',e=>{
  const key=e.target.dataset.key
  if(key||e.target===canvas){
    e.target.setPointerCapture(e.pointerId)
    if(key)keys.add(key)
    else drag=e
  }
})
document.addEventListener('lostpointercapture',e=>{
  if(e.target===canvas)drag=null
  keys.delete(e.target.dataset.key)
})
canvas.addEventListener('pointermove',e=>{
  if(drag&&!trip){
    view?.step(0,0,(drag.clientX-e.clientX)*.005,(drag.clientY-e.clientY)*.005)
    drag=e
  }
})
let last=0
function frame(ms){
  const dt=Math.min(.08,(ms-last)/1000);last=ms
  if(view){
    const axis=(a,b)=>Number(keys.has(a))-Number(keys.has(b))
    if(keys.size&&!trip){
      const x=axis('d','a'),z=axis('w','s'),scale=4*dt/Math.max(1,Math.hypot(x,z))
      view.step(x*scale,z*scale,(axis('q','e')+axis('arrowleft','arrowright'))*dt*1.9,axis('arrowup','arrowdown')*dt)
      const p=view.pos
      if(Math.hypot(lastCrowd.x-p.x,lastCrowd.z-p.z)>10)crowd()
      const nearest=places.find(q=>q.side===Math.sign(p.x)&&Math.abs(p.x)>7&&Math.abs(p.z-q.z)<5.95)
      const id=nearest?.id||(p.z<-16?'park':p.z>46?'station':'plaza')
      if(id!==s.focus){s.focus=id;if(nearest)service=id;label()}
    }
    view.draw()
  }
  requestAnimationFrame(frame)
}
function fallback(){
  view=null;pause();panel(0);label();note('3D không khả dụng · Dùng bản đồ hoặc tải lại')
}
pause()
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()})
try{
  const raw=sessionStorage.getItem(storage)
  if(raw){sessionStorage.removeItem(storage);({s,people}=restore(blocks,raw))}
}catch{note('Không thể đọc bộ nhớ tạm')}
try{view=createView(canvas,mode);refresh();view.jump(s.focus)}catch(err){console.warn(err);view=null;refresh();fallback()}
requestAnimationFrame(frame)
if(location.hash==='#inspect')window.cityInspect={get view(){return view},get state(){return s},act,focus,refresh}

// The release overlay owns neither the live route nor the resident clock.
export function suspendCity(){
  const resume=playing
  pause();keys.clear();drag=null
  return {n:s.n,resume(){if(resume&&!document.hidden&&!playing)act('play')}}
}
