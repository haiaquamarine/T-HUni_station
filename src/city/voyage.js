import {suspendCity} from './main.js'
import {initial,advance,restoreMission,audit,report,cases,resources,keys,spec} from './mission.js'
import {cinema,sample,frames,fps,length,shots} from './film.js'
import {scenarios,ids} from './plan.js'
import css from './voyage.css?inline'

document.head.appendChild(document.createElement('style')).textContent=css
const $=id=>document.getElementById(id)
const fmt=n=>n.toLocaleString('vi-VN',{maximumFractionDigits:2})
const names={...resources,beds:['Giường','chỗ']}
const start=document.body.appendChild(document.createElement('div'))
start.id='launch'
start.innerHTML='<button id="expedition">◎ &nbsp; Hành trình</button><button id="screening">▷ &nbsp; Phim</button>'
const overlay=document.body.appendChild(document.createElement('dialog'))
overlay.id='voyage'
const store='thuni.mission.s16.v1'
const options=(choices,value)=>Object.entries(choices).map(([key,text])=>
  `<option value="${key}" ${String(value)===key?'selected':''}>${text}</option>`).join('')
let previous,mission,task=0,zone='all',target=365,busy=false,film,raf,frame=0
const header=(kind,title)=>`<div class="v-head"><div><code>T-HUni &nbsp; / &nbsp; MK.IV &nbsp; + &nbsp; ${kind}</code>
  <h2>${title}</h2></div><button id="dismiss" aria-label="Trở về thành phố">Đóng ×</button></div>`
function open(kind){
  if(overlay.open)return
  previous=suspendCity()
  overlay.className=kind
  overlay.showModal()
  if(kind==='projection')movie()
  else consoleView()
  $('dismiss').onclick=close
  $('dismiss').focus()
}
function close(){
  if(!overlay.open)return
  ++task;busy=false
  cancelAnimationFrame(raf);film?.dispose();film=null
  overlay.close();overlay.replaceChildren()
  previous.resume()
}
$('expedition').onclick=()=>open('analysis')
$('screening').onclick=()=>open('projection')
overlay.addEventListener('cancel',e=>{e.preventDefault();close()})
overlay.addEventListener('keydown',e=>e.stopPropagation())
overlay.addEventListener('pointerdown',e=>e.stopPropagation())
document.addEventListener('visibilitychange',()=>{if(document.hidden&&film)pauseFilm()})

function consoleView(){
  mission??=initial(previous.n)
  overlay.innerHTML=header('S13–14','Hành trình dài hạn')+`
    <div class="v-input">
    <label>Dân số<select id="passengers">${options(Object.fromEntries(scenarios.map(n=>[n,fmt(n)])),mission.n)}</select></label>
    <label>Kịch bản<select id="scenario">${options(cases,mission.scenario)}</select></label>
    <label>Đích<select id="years">${options({365:'1 năm',3650:'10 năm',10950:'30 năm'},target)}</select></label>
    <label>Thu hồi nước<select id="rate">${options({80:'80%',90:'90%',95:'95%'},mission.rate)}</select></label>
    <button class="primary" id="run">Chạy đến đích</button></div>
    <p id="explain"></p>
    <div class="v-actions"><button id="day">+1 ngày</button><button id="month">+30 ngày</button>
    <button id="reset">Từ đầu</button><button id="record">Lưu thử nghiệm</button><button id="resume">Nạp</button><button id="export">Xuất JSON</button></div>
    <div id="v-note" role="status"></div>
    <div id="summary"></div>
    <div class="v-line"><h3>Sổ tài nguyên</h3><select id="zone" aria-label="Phạm vi">${options({all:'Tổng 12 khu',...Object.fromEntries(ids.map(z=>[z,z]))},zone)}</select></div>
    <div class="v-table" id="ledger"></div>
    <details><summary>Quy ước và giới hạn</summary>
    <p>Đồng hồ thử nghiệm tách khỏi đồng hồ phố. Dân số giữ nguyên, 365 ngày/năm. Đổi dân số, kịch bản hoặc thu hồi sẽ bắt đầu lại. Ngày có thiếu dù chỉ một dịch vụ được tính 24 giờ gián đoạn. Không cộng lặp giữa các khu.</p>
    <p>Nhiệt và rác là lượng chờ xử lý. Cột cuối đếm giờ có thiếu hoặc vượt giới hạn, cộng theo khu. Khí tính theo khối lượng quy đổi, chưa tách thành phần. Kho trung tâm 3.000 linh kiện nằm ngoài tổng 12 khu. Chuyển vào khu sẽ trừ kho tương ứng. Chưa có dữ liệu kiểm chứng nguồn điện dân dụng, sản lượng, sức khỏe và năng lực tự chủ.</p></details>
    <p class="v-foot">Mô phỏng giả định · Chưa đủ dữ liệu để kết luận tàu tự chủ.</p>`
  function set(){
    const rate=mission.scenario==='scarce'?mission.rate:+$('rate').value
    mission=initial(+$('passengers').value,$('scenario').value,{rate})
    message('Đã đặt lại tham số và tồn đầu.')
    update()
  }
  for(const k of ['passengers','scenario','rate'])$(k).onchange=set
  $('years').onchange=()=>{target=+$('years').value;update()}
  $('zone').onchange=()=>{zone=$('zone').value;update()}
  $('day').onclick=()=>run(mission.day+1)
  $('month').onclick=()=>run(mission.day+30)
  $('reset').onclick=set
  $('run').onclick=()=>{
    if(busy){busy=false;++task;message('Đã dừng tại ranh giới ngày.');update();return}
    if(target<=mission.day)set()
    run(target)
  }
  $('record').onclick=()=>{
    try{localStorage.setItem(store,JSON.stringify(mission));message('Đã lưu ngày '+fmt(mission.day))}
    catch{message('Không thể lưu. Hãy dùng Xuất JSON để giữ sổ.')}
  }
  $('resume').onclick=()=>{
    try{
      const saved=restoreMission(localStorage.getItem(store))
      mission=saved
      $('passengers').value=saved.n;$('scenario').value=saved.scenario;$('rate').value=saved.rate
      message('Đã đối chiếu và nạp ngày '+fmt(mission.day));update()
    }catch{message('Thiếu bản lưu hoặc sổ không khớp. Phiên hiện tại được giữ.')}
  }
  $('export').onclick=()=>{
    const a=document.createElement('a')
    const file=new Blob([JSON.stringify({spec,state:mission,report:report(mission)},null,2)],{type:'application/json'})
    a.href=URL.createObjectURL(file);a.download='THUni-'+mission.scenario+'-'+mission.n+'-D'+mission.day+'.json'
    a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
  }
  update()
}
function message(text){$('v-note').textContent=text}
function run(until){
  const token=++task
  const end=Math.min(until,10950)
  busy=true;message('Đang tính từng ngày…')
  const chunk=()=>{
    if(task!==token)return
    try{
      advance(mission,Math.min(end-mission.day,365))
      if(mission.day===end){busy=false;message('Đã đối chiếu 12 khu. Sai số sổ bằng 0.')}
      update()
      if(busy)requestAnimationFrame(chunk)
    }catch{busy=false;message('Lỗi tính toán. Dừng thử nghiệm, chưa xác định kết quả.')}
  }
  chunk()
}
function incident(e){
  return e?'Ngày '+fmt(e.day)+' · '+e.district+' · '+names[e.key][0]:'Chưa ghi nhận'
}
function update(){
  const s=mission,r=report(s),row=zone==='all'?audit(s):s.zones.find(q=>q.id===zone)
  for(const key of ['passengers','scenario','years','day','month','reset','record','resume','rate','export'])$(key).disabled=busy
  $('run').textContent=busy?'Tạm dừng':s.day>=target?'Chạy lại':'Chạy đến đích'
  $('rate').disabled=busy||s.scenario==='scarce'
  $('rate').value=s.scenario==='scarce'?80:s.rate
  $('explain').textContent={
    base:'Nguồn điện 68 MWh/khu/ngày, thu hồi theo lựa chọn. Không tiếp tế ngoài tàu.',
    scarce:'Cố định thu hồi 80%, nguồn điện giảm còn 56 MWh/khu/ngày.',
    outage:'Từ ngày 60, giảm điện và kíp trực, ngừng giao linh kiện và dừng nguồn trồng H3P.',
    repair:'Cùng sự cố ngày 60, nối lại nguồn và nhân lực vào đầu ngày 120.'
  }[s.scenario]
  const incidents=keys.map(k=>({k,hour:Math.min(...s.zones.map(z=>z.first[k]??Infinity))}))
    .filter(item=>Number.isFinite(item.hour)).sort((a,b)=>a.hour-b.hour)
  const calendar=incidents.map(({k,hour})=>'<span>Ngày '+fmt(1+Math.floor(hour/24))+' · '+resources[k][0]+'</span>').join('')
  $('summary').innerHTML=`<div class="v-line"><strong>Ngày ${fmt(s.day)}</strong><small>Đích ${fmt(target)} ngày · ${s.n>12000?'thiếu 3.000 giường':'đủ ô theo sổ'}</small></div>
    <div class="meter"><div style="width:${Math.min(100,s.day*100/target)}%"></div></div>
    <div class="v-cards">
    <div><small>Vi phạm đầu tiên</small><b class="${r.first?'warn':''}">${incident(r.first)}</b></div>
    <div><small>Thiếu dịch vụ đầu tiên</small><b>${incident(r.firstService)}</b></div>
    <div><small>Giờ gián đoạn toàn tàu</small><b>${fmt(r.hours)} h</b></div>
    <div><small>Lần đầu hết gián đoạn</small><b>${r.firstRecovery?'Ngày '+fmt(r.firstRecovery.day):'—'}</b></div></div>
    ${calendar?'<div class="v-events"><small>Lần đầu từng dịch vụ gặp sự cố</small>'+calendar+'</div>':''}
    <p>Kíp nhỏ nhất ${r.minStaff}/khu · Bảo trì ${fmt(s.events.repaired)}/${fmt(s.events.maintenance)} · Giao lỡ ${fmt(s.events.missed)} · Kho trung tâm còn ${fmt(s.depot)} linh kiện</p>`
  $('ledger').innerHTML=`<table><thead><tr><th>Tài khoản</th><th>Đầu</th><th>Vào</th><th>Ra</th><th>Còn</th><th>Giờ-khu</th></tr></thead><tbody>`+
    keys.map(k=>{
      const [label,unit]=resources[k],scale=unit==='Wh'?1e6:unit==='cái'?1:1000
      const unitLabel={mL:'L',g:'kg',Wh:'MWh',cái:'cái'}[unit]
      const vals=[spec.initial[k]*(zone==='all'?12:1),row.input[k],row.output[k],(row.total||row.stock)[k]]
      return `<tr><td>${label} · ${unitLabel}</td>${vals.map(a=>'<td>'+fmt(a/scale)+'</td>').join('')}<td class="${row.down[k]?'warn':''}">${fmt(row.down[k])}</td></tr>`
    }).join('')+'</tbody></table>'
}
function pauseFilm(){
  cancelAnimationFrame(raf);raf=0
  if($('v-play'))$('v-play').textContent='Phát'
}
function movie(){
  overlay.innerHTML=header('S15','Một ngày ở Thiên Hà')+`
    <canvas id="reel" width="960" height="540"></canvas>
    <div class="v-actions"><button id="v-play" class="primary">Phát</button>
    <select id="cut" aria-label="Chọn cảnh">${options(Object.fromEntries(shots.map((s,i)=>[i,s.title])),0)}</select>
    <button id="v-back">−1</button><button id="v-forward">+1</button><small id="v-time"></small></div>
    <input type="range" aria-label="Khung phim" id="seek" min="0" max="${frames-1}" value="0">
    <p id="cinema-note">Phim thử 18 giây · 24 hình/giây · Các cảnh dàn dựng tại H3P, có lược đường đi.</p>`
  function seek(n){
    frame=Math.max(0,Math.min(n,frames-1))
    film.paint(frame)
    $('seek').value=frame;$('cut').value=sample(frame).index
    $('v-time').textContent=(frame/fps).toFixed(2)+' s  ·  #'+frame
  }
  try{film=cinema($('reel'));seek(0)}
  catch{$('cinema-note').textContent='Không thể dựng phim 3D. Mở MP4 kèm gói ngoại tuyến.';return}
  $('v-play').onclick=()=>{
    if(raf)return pauseFilm()
    if(frame===frames-1)seek(0)
    const began=performance.now()-frame/fps*1000
    const tick=ms=>{
      const n=Math.min(frames-1,Math.floor(Math.max(0,ms-began)*fps/1000))
      if(n!==frame)seek(n)
      if(n>=frames-1)return pauseFilm()
      raf=requestAnimationFrame(tick)
    }
    $('v-play').textContent='Dừng';raf=requestAnimationFrame(tick)
  }
  $('cut').onchange=e=>{pauseFilm();seek(+e.target.value*length)}
  $('seek').oninput=e=>{pauseFilm();seek(+e.target.value)}
  $('v-back').onclick=()=>{pauseFilm();seek(frame-1)}
  $('v-forward').onclick=()=>{pauseFilm();seek(frame+1)}
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)
    $('cinema-note').textContent='Giảm chuyển động · Chọn từng cảnh hoặc tiến từng khung. Phim chỉ chạy khi chọn Phát.'
}
