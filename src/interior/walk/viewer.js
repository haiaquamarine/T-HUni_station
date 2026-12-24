import style from './viewer.css?inline'
import {stage} from './stage.js'
import {location,landing,lobby,home,journey,gates,confirmLock,clear} from './spatial.js'
import {roles,station} from '../network.js'
import {advance,traffic,moveLot,chain,telemetry,shelters,budget} from '../world.js'

const points=[
  [landing,'07 · Cửa tiếp nhận'],[lobby,'07 · Sảnh sau khóa'],['K10-L02','K10 · Ga chuyển tuyến'],
  ['K04-L02','K04 · Ga dân cư'],['H3P-L01','H3P · Sảnh khu ở'],[home,'G13 · Ô ngủ 04'],
  ['H3P-L06','H3P · Lớp học'],['H3P-L09','H3P · Trú tạm'],['H70-L01','H70 · Cấp cứu'],
  ['H73-L04','H73 · Quan sát'],['A1P-L01','A1P · Vách quan sát'],['A2M-L01','A2M · Vườn kín'],['A51-L05','A51 · Đóng gói'],
  ['C01-L05-R01','C01 · Chỉ huy'],['C02-L04','C02 · Dự phòng'],['F03-L00','F03 · Kho hàng'],
  ['F04-L02','F04 · Xưởng máy'],['F05-L02','F05 · Hàng trả'],['P1P-S00','P1P · Nguồn'],
  ['T1M-S01','T1M · Két'],['D1P-S00','D1P · Đẩy +Z'],['D1M-S00','D1M · Đẩy −Z'],['N01-S00','N01 · Đầu dò']
]
const option=(value,title)=>`<option value="${value}">${title}</option>`
const key=(id,label)=>`<button type="button" id="${id}">${label}</button>`
const pad=(code,label)=>`<button data-key="${code}" aria-label="${code}">${label}</button>`

export function openWalk(holder,{blocks,s,source,role,address,itinerary,exit}){
  const root=holder.attachShadow({mode:'open'})
  root.innerHTML=`<style>${style}</style>
    <div id="viewer">
      <header><div><small>T-HUni &nbsp;/&nbsp; Mk.III</small><strong>Khám phá nội thất</strong></div>
        <label>Vai truy cập<select id="access">${Object.entries(roles).map(pair=>option(...pair)).join('')}</select></label>
        ${key('atlas','← Atlas 2D')}</header>
      <div id="window">
        <canvas tabindex="0" aria-label="Nội thất 3D. Kéo để nhìn, WASD di chuyển, Q E đổi độ cao."></canvas>
        <div id="caption"><strong id="address"></strong><span id="title"></span></div>
        <div id="tag"></div>
        <div id="aim">+</div>
        <div id="pad">${pad('KeyQ','−')}${pad('KeyW','↑')}${pad('KeyE','+')}${pad('KeyA','←')}${pad('KeyS','↓')}${pad('KeyD','→')}</div>
        <div id="tools">${key('cut','Mặt cắt')}${key('center','Định tâm')}${key('stop','Dừng')}</div>
      </div>
      <aside>
        <h2>Điểm xem độc lập</h2>
        <select id="place" aria-label="Điểm xem mẫu">${option('','Chọn khu vực…')}${points.map(pair=>option(...pair)).join('')}</select>
        <form id="goto"><input id="target" aria-label="Địa chỉ 3D" placeholder="${home}" required><button>Xem</button></form>
        <small>Chọn điểm để khảo sát riêng. Dùng tuyến để kiểm tra đường đi.</small>
        <div id="operations"></div>
        <div id="guide"></div>
        <h2>Hình ảnh</h2>
        <select id="lighting" aria-label="Ánh sáng"><option value="service">Vận hành</option><option value="cinema">Điện ảnh</option><option value="night">Ca đêm</option></select>
        <div class="actions"><button id="gray" aria-pressed="false">Ảnh xám</button><button id="photo">Lưu PNG</button></div>
        <div id="readout"></div>
        <div class="actions">${key('tick','+ 60 s')}${key('shift','+ 15 phút')}</div>
        <small>Kéo để nhìn · WASD để di chuyển · Q/E lên xuống · phím mũi tên để xoay. Nhấn vào khung nhìn trước khi dùng phím.</small>
      </aside>
      <footer><b id="clock"></b><span role="status" id="message"></span></footer>
    </div>`
  const $=id=>root.getElementById(id)
  const canvas=root.querySelector('canvas')
  const view=stage(canvas,blocks,s,source)
  const abort=new AbortController()
  const held=new Set()
  const locked=()=>source.film||s.paused
  let frame=0,last=0,drag,trip,index=0,active=role,track='A'
  const note=message=>{$('message').textContent=message}
  const stop=()=>{
    cancelAnimationFrame(frame)
    held.clear()
    frame=0;last=0;drag=null
  }
  const sayTime=()=>{$('clock').textContent='T + '+s.seconds+' s'+(locked()?'  /  Tạm ngưng':'')}
  function currentRoom(){
    const p=view.site
    if(!p.lock)return p.room
    return p.p.rooms[view.eye.z>0?0:view.eye.z> -8?1:2]
  }
  function identify(){
    const room=currentRoom()
    canvas.dataset.sector=room.id
    if($('address').textContent===room.id)return
    $('address').textContent=room.id
    $('title').textContent=view.site.p.level.title+' · '+room.label
  }
  function update(){
    const p=view.site
    if(!p)return
    const {id,b,n}=p
    const t=traffic(s,blocks)
    const marker=active==='robot'?'ROBOT  /  TRỄ GIẢ ĐỊNH 0,2 s':active==='cargo'?'CAMERA HÀNG G':'TẦM NGƯỜI'
    $('tag').textContent=view.cutting?'MẶT CẮT  /  Y + 2,1 m':marker
    $('cut').textContent=view.cutting?'Tầm mắt':'Mặt cắt'
    identify()
    $('access').value=active
    $('place').value=points.find(([a])=>a===id||a===p.p.prefix)?.[0]||''
    const controls=[]
    if(p.entry){
      const k=gates(s,source)
      const ready=view.eye.z< -8.6&&s.lock===0
      controls.push('<h2>Khóa A · '+k.label+'</h2>')
      if(!ready)controls.push(key('step',['Yêu cầu vào khóa','Mở cửa nguồn','Xác nhận cách ly','Mở cửa đích','Xác nhận ra sảnh'][s.lock]))
      if(k.outer||k.inner)controls.push(key('cross',k.outer?'Qua cửa nguồn':'Qua cửa đích'))
      if(ready)controls.push(key('transfer','Chuyển nhanh → K10'))
      controls.push('<small>Điểm đầu nằm trong F01. Cầu xuyên vỏ chưa xác minh.</small>')
    }else if(p.bay&&b.id==='F01')controls.push(key('transfer','Chuyển nhanh → K10'))
    if(p.cabin)controls.push('<h2>Khoang chung · '+p.cores.join(' / ')+'</h2>'+key('common','Nhìn về hai lõi'))
    if(p.platform)controls.push(key('arrival','Đoàn mẫu · + 5 s'))
    if(b.type==='STA'&&n===2&&!trip)controls.push(key('line','Sân ga '+(track==='A'?'B ●':'A ▲')+' · chuyển góc'))
    if(active==='cargo')controls.push(key('lot','Chuyển lô AG-01'))
    $('operations').innerHTML=controls.join('')
    if(trip){
      const leg=trip.legs[index]
      $('guide').innerHTML=`<h2>Chặng ${index+1} / ${trip.waypoints.length}</h2>
        <p>${leg?leg.kind+' '+leg.track+' → '+leg.to+' · '+leg.m+' m':index===0?'Đổi tầng qua lõi chung':'Đã đến đích'}</p>
        <small>Rút gọn · cả tuyến ${trip.metres} m, lược ${trip.railSeconds} s tàu. Không đổi đồng hồ.</small>
        <div class="actions">${index?key('prev','← Trước'):''}${index<trip.waypoints.length-1?key('next','Chặng sau →'):''}</div>`
    }else if(!p.entry){
      const dest=active==='robot'?(b.zone==='NAV'||b.id==='C04'?'N01-S00':b.zone==='PWR'?'P1P-S00':'D2P-S00'):
        active==='cargo'?'F03-L00':b.id==='K10'?lobby:p.cabin?b.id+'-L06-R01':home
      $('guide').innerHTML=`<h2>Chuyển nhanh theo tuyến</h2><form id="travel">
        <input id="destination" aria-label="Đích tuyến 3D" value="${dest}" required><button>Đi →</button></form>
        <small>Đường đi dùng quyền và sự cố trong atlas.</small>`
    }else $('guide').replaceChildren()
    let info='Ca '+(t.shift+1)+' · '+t.queue+' chờ · '+t.boarded+' đã lên'
    if(b.type==='RES'){
      const district=t.districts.find(d=>d.id===b.id)
      info=b.id+' · '+district.present+' người tại khu · '+station[b.id]
      if(n===9&&b.id==='H3P')info+=' · Thiếu sau phân bổ '+shelters(s,blocks).missing
    }
    if(b.zone==='AGR')info=budget(s.population,s.fault).crops+' m² · Bù '+budget(s.population,s.fault).loss+' m³/ngày'
    if(b.zone==='CMD')info=(s.backup?'C02':'C01')+' · Dữ liệu cuối T + '+s.lastData+' s'
    if(b.zone==='FRT'||active==='cargo')info='AG-01 · '+chain[s.lot]+' / RT-01 · '+(s.returnDone?'F05':s.returnWaiting?'Chờ tại F03':'F03')
    if(b.zone==='DRV')info=telemetry(s,source).filter(o=>o.side===b.id.at(-1)).map(o=>'D'+o.bank+' ×3 · '+o.status).join(' / ')||'Robot · tuyến bảo trì phía trước'
    if(b.type==='STA')info+=' · '+(track==='G'?'Hàng G':t.trains.find(o=>o.line===track)?.open?'Đoàn mẫu '+track:'Gián đoạn '+track)
    $('readout').textContent=info
    sayTime()
  }

  function show(addr,as=active,line='A'){
    const next=location(blocks,addr,as,s)
    if(next.error){
      $('access').value=active
      $('place').value=''
      note(next.error)
      return false
    }
    stop()
    active=as
    track=as==='cargo'?'G':line
    if(next.platform&&next.n===2){
      if(!trip&&addr.split('-').length>2)track=['R01','R02'].includes(next.room.code)?'B':'A'
    }
    view.load(next,track)
    update()
    note(next.entry?'Xác nhận từng bước tại khóa A. Hai cửa không mở đồng thời.':
      'Khu vực mẫu · '+next.width.toFixed(1)+' × '+next.depth.toFixed(1)+' m · '+next.b.name)
    canvas.focus({preventScroll:true})
    return true
  }
  function inspect(addr,as=active){
    const previous=trip
    trip=null
    if(!show(addr,as))trip=previous
  }
  function stepTrip(i){
    if(!trip||i<0||i>=trip.waypoints.length)return
    const old=index
    index=i
    const line=trip.legs[i]?.track||trip.legs[i-1]?.track
    let addr=trip.waypoints[i]
    if(line==='B'&&/^K\d\d(-L02)?$/.test(addr))addr=addr.slice(0,3)+'-L02-R01'
    if(!show(addr,active,line))index=old
  }
  function plan(from,to){
    const j=journey(blocks,from,to,active,s)
    if(j.error){note(j.error);return}
    for(const addr of j.waypoints){
      const target=location(blocks,addr,active,s)
      if(target.error){note(target.error);return}
    }
    trip=j
    stepTrip(0)
  }

  const motion=matchMedia('(prefers-reduced-motion: reduce)')
  const sensitivity=()=>motion.matches ? .55 : 1
  function tick(now){
    const dt=(last?Math.min(.08,(now-last)/1000):.036)*sensitivity()
    last=now
    const axis=(a,b)=>Number(held.has(a))-Number(held.has(b))
    const x=axis('KeyD','KeyA'),y=axis('KeyE','KeyQ'),z=axis('KeyS','KeyW')
    const speed=dt*2.4/Math.max(1,Math.hypot(x,z))
    if(x||y||z)view.travel(x*speed,y*dt,z*speed)
    const rx=axis('ArrowRight','ArrowLeft'),ry=axis('ArrowDown','ArrowUp')
    if(rx||ry)view.turn(rx*dt*1.44,ry*dt*1.44)
    if(view.site?.lock)identify()
    if(view.site?.entry&&s.lock===0&&view.eye.z< -8.6&&!$('transfer'))update()
    if(held.size)frame=requestAnimationFrame(tick)
    else stop()
  }
  function hold(code){
    if(!view.site||view.cutting)return
    held.add(code)
    if(!frame)frame=requestAnimationFrame(tick)
  }
  canvas.onkeydown=e=>{
    if(!/^(Key[WASDQE]|Arrow(Left|Right|Up|Down))$/.test(e.code))return
    e.preventDefault()
    hold(e.code)
  }
  canvas.onkeyup=e=>held.delete(e.code)
  canvas.onblur=stop
  canvas.onpointerdown=e=>{
    canvas.focus({preventScroll:true})
    canvas.setPointerCapture(e.pointerId)
    drag=[e.clientX,e.clientY]
  }
  canvas.onpointermove=e=>{
    if(!drag||!view.site)return
    view.turn((e.clientX-drag[0])*.005*sensitivity(),(e.clientY-drag[1])*.005*sensitivity())
    drag=[e.clientX,e.clientY]
  }
  canvas.onlostpointercapture=()=>{drag=null}
  for(const button of root.querySelectorAll('[data-key]')){
    button.onpointerdown=e=>{
      e.preventDefault()
      button.setPointerCapture(e.pointerId)
      hold(button.dataset.key)
    }
    button.onlostpointercapture=()=>held.delete(button.dataset.key)
    button.onclick=e=>{if(e.detail===0){hold(button.dataset.key);tick(performance.now());stop()}}
  }
  window.addEventListener('blur',stop,{signal:abort.signal})
  canvas.addEventListener('webglcontextlost',()=>exit(null,'Đã mất WebGL. Bản đồ vẫn hoạt động.'),{signal:abort.signal})
  $('access').onchange=e=>{
    const as=e.target.value
    if(as==='robot')inspect('C04-L03',as)
    else if(as==='cargo')inspect('K10-L00',as)
    else inspect('K10-L02',as)
  }
  $('place').onchange=e=>{if(e.target.value)inspect(e.target.value)}
  $('goto').onsubmit=e=>{e.preventDefault();inspect($('target').value)}
  $('guide').onsubmit=e=>{
    e.preventDefault()
    plan(view.site.id,$('destination').value.trim().toUpperCase())
  }
  function goThrough(){
    const gate=gates(s,source)
    if(!gate.inner&&!gate.outer)return note('Không có cửa mở')
    const z=gate.inner?-11:-4
    if(Math.abs(view.eye.x)>.76||view.eye.z<z)return note('Đứng giữa làn trước cửa rồi thử lại.')
    if(!clear(view.site,view.eye.x,z))return
    // Straight assisted transfer in the sector frame, independent of heading.
    view.pass(z)
    identify()
    note('Đã qua cửa. Xác nhận bước tiếp theo.')
  }
  const grade=()=>{if(view.site)view.lighting($('lighting').value,$('gray').ariaPressed==='true')}
  $('lighting').onchange=grade
  root.addEventListener('click',e=>{
    const id=e.target.id
    if(id==='atlas')return exit(view.site&&currentRoom().id,'',active)
    if(!view.site)return
    if(id==='gray'){
      $('gray').ariaPressed=String($('gray').ariaPressed!=='true')
      grade()
    }
    if(id==='photo'){
      stop()
      const a=document.createElement('a')
      a.download='THUni-III-'+view.site.id+'-'+$('lighting').value+($('gray').ariaPressed==='true'?'-gray':'')+'.png'
      a.href=view.snapshot()
      a.click()
    }
    if(id==='stop')stop()
    if(id==='center'){stop();view.recenter();update()}
    if(id==='cut'){stop();view.cut();update()}
    if(id==='prev')stepTrip(index-1)
    if(id==='next')stepTrip(index+1)
    if(id==='transfer'&&(!view.site.entry||view.eye.z< -8.6&&s.lock===0))
      {plan(view.site.entry?lobby:view.site.id,'K10-L02');if(trip)stepTrip(1)}
    if(id==='common'){view.common();update();note('Nhìn về lõi A · Lõi B ở phía đối diện')}
    if(id==='line')inspect(view.site.p.prefix+(track==='A'?'-R01':'-R03'))
    if(!['step','cross','tick','shift','lot','arrival'].includes(id))return
    if(locked()||view.cutting)return note('Tạm ngưng · thoát phim, mặt cắt hoặc tiếp tục lượt trong atlas.')
    if(id==='cross')return goThrough()
    if(id==='step'&&!confirmLock(s,source,view.eye))return note('Giữ khóa. Kiểm tra vị trí, tuyến bận, vật cản và cảm biến.')
    if(id==='lot'&&!moveLot(s,blocks))return note('Lô đã đến hoặc bị cô lập.')
    if(id==='arrival')advance(s,5)
    if(id==='tick'||id==='shift')advance(s,id==='tick'?60:900)
    view.refresh()
    update()
    note(id==='step'?gates(s,source).label:'Đã cập nhật lượt mô phỏng.')
  })
  try{
    if(itinerary)plan(itinerary.from,itinerary.to)
    else inspect(address)
    if(!view.site){
      const reason=$('message').textContent
      view.dispose();abort.abort()
      queueMicrotask(()=>exit(null,reason))
      return {dispose(){}}
    }
  }catch(e){abort.abort();view.dispose();throw e}
  return {dispose(){stop();abort.abort();view.dispose()}}
}
