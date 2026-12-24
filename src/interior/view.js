import css from './atlas.css?inline'
import csv from '../../docs/interior/LOCATIONS.csv?raw'
import {locations,zones,levels,resolveAddress,doorPath} from './layout.js'
import {roles,stops,route,allowed,station} from './network.js'
import {initial,traffic,advance,record,budget,telemetry,chain,moveLot,sendReturn,shelters,
  lockStatus,stepLock,incidents,demonstrate} from './world.js'
import {colors,overview,views,section,floor,railway} from './draw.js'

const home='H3P-L03-G13-R04'
const examples=[
  ['Về nhà','F01-L02-R03',home,'resident'],
  ['Tàu nhanh','K10','K04','resident'],
  ['Nhập kho','F01','F03','cargo'],
  ['Chuyển cáng','H4M-L08-R09','H70-L01-R01','aid'],
  ['Đi học',home,'H3P-L06-R01','resident'],
  ['Đổi ca','K01','C01-L05-R01','crew'],
  ['Đầu dò','C04','N01','robot'],
  ['Thu hồi','F05','F04','cargo'],
  ['Bảo trì','K10','F06-L04','crew'],
  ['Nguồn','P30','P1P','robot'],
  ['Két','T30','T2M','robot'],
  ['Vành lực','T30','D2M','robot']
]
const pages=['Bản đồ','Mặt bằng','Tuyến đường','Vận hành','Sự cố']
const num=n=>Number(n.toFixed(2)).toLocaleString('vi-VN')
const btn=(key,title,active=false)=>`<button data-act="${key}" aria-pressed="${active}">${title}</button>`
const select=(id,name,entries,value)=>`<label>${name}<select id="${id}">${Object.entries(entries).map(([v,t])=>
  `<option value="${v}" ${v===String(value)?'selected':''}>${t}</option>`).join('')}</select></label>`
const flag=(id,name,checked)=>`<label class="flag"><input type="checkbox" id="${id}" ${checked?'checked':''}> ${name}</label>`
const panel=(name,body)=>`<article><h2>${name}</h2>${body}</article>`
const stat=(title,value)=>`<div class="stat"><small>${title}</small><strong>${value}</strong></div>`
const doorName=open=>open==null?'Chưa rõ':open?'Mở':'Đóng'

export function mount(host,close,loadWalk) {
  const blocks=locations(csv)
  if(blocks.size!==66)throw Error('Thiếu địa điểm I0')
  const wrapper=document.createElement('div')
  host.replaceChildren(wrapper)
  const root=wrapper.attachShadow({mode:'open'})
  let tab=0,zone='',side='',cut='',group='',overlay=true,notice='',source={}
  let s=initial(),focus=resolveAddress(blocks,home)
  let [,from,to,role]=examples[0]
  const fault=(key,label)=>flag(key,label,s.fault[key])
  const match=b=>(!zone||b.zone===zone)&&(!side||Math.sign(b.z)===Number(side))
  function locate(id,page=1){
    const next=resolveAddress(blocks,id)
    if(!next){notice='Không tìm thấy địa chỉ. Thử '+home;return}
    focus=next
    group=next.room?.code.startsWith('G')?next.room.code.slice(0,3):''
    if(!match(next.b))zone=side=''
    cut=''
    tab=page
  }
  function info(){
    const {b,p,room:r}=focus
    const point=r||b
    const here=r?.id||p.prefix
    const rooms=p.rooms.filter(t=>!group||t.code.startsWith(group))
    const access=allowed(b,role)
    const doors=r?p.doors.filter(d=>d.a===r.id||d.to===r.id):[]
    const blocked=new Set(s.fault.doors)
    return panel(b.id+' · '+zones[b.zone],
      `<h3>${r?.label||b.name}</h3><code>${here}</code>
      <p>${b.z>0?'Mạn +Z':b.z<0?'Mạn −Z':'Giữa tàu'} · ${{P:'Kín',B:'Có khóa',V:'Robot · vùng V'}[b.pressure]} · ${station[b.id]||b.type}</p>
      <p>${r?'Tâm phòng trên sàn':'Tâm khối'} X / Y / Z<br><b>${[point.x,point.y,point.z].map(num).join(' / ')} m</b></p>
      <p>${r?[r.w,r.h].map(num).join(' × '):[b.dx,b.dy,b.dz].map(num).join(' × ')} m</p>
      ${select('level','Tầng / nhịp',Object.fromEntries(levels(b).map(l=>[l.n,l.code+' · '+l.title])),p.level.n)}
      ${tab===1?select('room','Phòng / ô chức năng',{'':'Toàn tầng',...Object.fromEntries(rooms.map(t=>[t.id,t.code+' · '+t.label]))},r?.id||''):btn('plan','Mở mặt bằng →',true)}
      <p class="${access?'':'warn'}">${roles[role]} · ${access?'Được tới khối':'Chỉ xem gián tiếp'}</p>
      ${btn('from','Đi từ đây')} ${btn('to','Đi tới đây')}
      ${doors.map(d=>`<p>${d.id} · ${num(d.size)} m · ${d.mode}<br>${btn('door:'+d.id,blocked.has(d.id)?'Bỏ chặn':'Thử chặn cửa')}</p>`).join('')}
      ${r?'Lối hình học '+[p.coreA,p.coreB].map(c=>c.at(-1)+' '+(doorPath(p,r.id,c,blocked)?'✓':'×')).join(' · '):''}`)
  }
  function maps(){
    const {b,p,room}=focus
    const menu=select('block','Địa điểm',Object.fromEntries([...blocks.values()].filter(match).map(t=>[t.id,t.id+' · '+t.name])),b.id)
    const trip=route(blocks,from,to,role,s.fault)
    const path=trip.legs.length?[trip.legs[0].from,...trip.legs.map(l=>l.to)]:[]
    return `<div class="layout"><article>
      ${tab===0?`<div class="row">${select('zone','Vùng',{'':'Tất cả',...zones},zone)}
      ${select('side','Mạn',{'':'Cả tàu',1:'+Z','-1':'−Z',0:'Giữa'},side)}
      ${select('cut','Hình chiếu',{'':'Nhìn từ trên',...Object.fromEntries(views.map((t,i)=>[i,'X = '+t.x+' m']))},cut)}</div>
      ${menu}
      <div class="chart">${cut===''?overview(blocks,b,zone,side,path):section(blocks,Number(cut))}</div>
      <p>${cut===''?'Chọn chấm để xem khối. Ô vuông là vùng V. Nét đứt mô tả tuyến đang chọn.':'Mặt cắt Y–Z · toàn bộ khối trong tiết diện, bỏ qua bộ lọc.'}</p>
      <div class="legend">${Object.entries(zones).map(([k,v])=>`<span style="color:${colors[k]}">● ${v}</span>`).join('')}</div>`:
      `${menu}<h2>${p.prefix} · ${p.level.title}</h2>
      <div class="row">${group?btn('whole','← Toàn tầng'):''}${flag('overlay','Cửa màu cam',overlay)}${btn('export','Tải danh mục JSON')}</div>
      <div class="chart">${floor(p,room,group,overlay)}</div>
      <p>Sàn / nhịp tại Y = ${num(p.level.y)} m · ${p.rooms.length} ô · ${p.doors.length} cửa. Khoảng trống dành cho kỹ thuật và lưu thông. Các lối nối là giả định.</p>`}
      </article><aside>${info()}</aside></div>`
  }
  function routes(t){
    const j=route(blocks,from,to,role,s.fault)
    return `<div class="layout"><article><h2>Lập hành trình</h2>
      <div class="row">${examples.map(([name,a,b,r],i)=>btn('ex:'+i,name,from===a&&to===b&&role===r)).join('')}</div>
      <form id="path"><label>Từ<input name="from" value="${from}"></label><label>Đến<input name="to" value="${to}"></label><button>Tìm đường</button></form>
      ${railway(blocks,j,t,s.fault.closed)}
      <p>A, B chở người · G chở hàng · tam giác chỉ đoàn mẫu. Đường đậm là chặng đi tàu.</p>
      ${j.error?`<h3 class="warn">${j.error}</h3>`:`<div class="row">${stat('Theo trục, ước tính',num(j.metres)+' m')}${stat('Đoạn đường tàu',num(j.rail)+' m')}${stat('Chỉ tính đi tàu',num(j.railSeconds)+' s')}</div>
      <p>${j.out.join(' → ')}</p>
      <ol>${j.legs.map(l=>`<li>${l.from} → ${l.to} · ${l.kind} ${l.track} · ${num(l.m)} m</li>`).join('')}</ol>
      <p>${j.into.join(' → ')}</p><small>Chưa tính đi trong tầng, đổi lõi, tăng tốc, xếp hàng hay cầu 07.</small>`}
      </article><aside>${panel('Thử gián đoạn',select('closed','Ga đóng',{'':'Không',...Object.fromEntries(stops.map(k=>[k,k]))},s.fault.closed||'')+
      select('power','Mất nguồn',{'':'Không',A:'A',B:'B',G:'G'},s.fault.power||'')+
      flag('edge','Đứt A · K04–05',s.fault.edge)+btn('reverse','Đảo chiều')+btn('dest','Xem đích'))}
      ${panel('Bệ 07 → F01','<p>Chuyển cảnh giả định. Chưa xác nhận đường xuyên vỏ. Tuyến về nhà bắt đầu tại sảnh sau khóa.</p>'+btn('tab:3','Kiểm tra khóa'))}</aside></div>`
  }

  function operations(t){
    const k=lockStatus(s),bud=budget(s.population,s.fault),shelter=shelters(s,blocks)
    return `<div class="grid">
      ${panel('01 · Sân 07 / F01',`<h3>${k.name}</h3>
      <p>Nguồn · ${doorName(k.source)} / Đích · ${doorName(k.target)}<br>Trong khóa · ${s.inside} / Đã qua · ${s.delivered}</p>
      ${fault('busy','Tuyến bận')}${fault('obstacle','Kiện chắn cửa')}${fault('sensor','Mất cảm biến')}
      ${btn('step','Xác nhận bước tiếp →',true)}
      <p>${source.busy?'Mk.II đang chờ ở giây 5. ':''}Mỗi lượt mẫu có một người. Chưa nối qua vỏ.</p>`)}
      ${panel('02 · Đổi ca '+(t.shift+1),`<div class="row">${stat('Ở khu',num(t.home))}${stat('Chờ',t.queue)}${stat('Đã lên',t.boarded)}</div>
      <p>Trong ca 8 giờ · tải thử 1.200 lượt trong 15 phút. Chỉ tính đoàn chạy suốt.</p>
      <details><summary>Phân bổ cư dân tại khu</summary><p>${t.districts.map(d=>d.id+' · '+d.present).join(' / ')}<br>Chưa phân khu · ${t.unassigned}</p></details>
      ${railway(blocks,{legs:[]},t,s.fault.closed)}
      ${btn('tab:2','Xem hành trình')}${btn('clock:60','+ 60 s')}`)}
      ${panel('03 · Cư trú',`<h3>${num(s.population)} người</h3><p>12.000 chỗ · ${bud.free<0?'Thiếu':'Trống'} ${num(Math.abs(bud.free))}</p>
      <p>H3P · ${shelter.residents} đăng ký · ${s.fault.refuge?600:1200} chỗ trú. ${s.fault.smoke?'Khói tại H3P · '+t.districts.find(d=>d.id==='H3P').present+' người tại khu.':''}</p>
      ${fault('refuge','Mất nơi trú A')}${flag('smoke','Khói H3P',s.fault.smoke)}
      <p>Thiếu tại khu · ${s.fault.refuge?Math.max(0,shelter.residents-600):0}<br>Dự kiến chuyển · ${shelter.transfers.map(o=>o.target+' +'+o.seats).join(' / ')||'—'} · Còn thiếu ${shelter.missing}</p>
      ${select('population','Đổi dân số và đặt lại lượt',{'9600':'9.600','12000':'12.000','15000':'15.000'},s.population)}`)}
      ${panel('04 · Vườn và nước',`<h3>${num(bud.crops)} m² trồng</h3>
      <p>${bud.water} m³/ngày · thu hồi ${bud.recovery*100}% · bù ${num(bud.loss)} m³/ngày. Chưa có dữ liệu điện dân dụng, kho dự trữ hoặc khẩu phần.</p>
      ${fault('farm','Cô lập A2M và một nhánh nước')}
      <p>AG-01 · ${chain.map((id,i)=>s.lot===i?'<b>'+id+'</b>':id).join(' → ')} ${s.lot===4?'· Bếp qua L00':''}</p>
      ${btn('lot','Chuyển một chặng')}
      <p>RT-01 · ${s.returnDone?'Đã tới F05':s.returnWaiting?'Chờ tại F03':'Tại F03'}</p>
      ${s.lot===4?flag('clean','Đã phân tách G',s.clean):''}${btn('return','Gửi hàng trả')}`)}
      ${panel('05 · Điều hành',`<h3>${s.backup?'C02 · K02':'C01 · K01'}</h3>
      <p>C03 → BRG / COM · Màn cảm biến<br>Lần nhận cuối T + ${s.lastData} s</p>
      ${fault('signal','Mất dữ liệu chính')}
      ${btn('backup',s.backup?'Trở về C01':'Chuyển sang C02')}
      <p>Chỉ kíp trực được đổi trạm. C04 → N02 → N01 chỉ điều khiển từ xa.</p>
      ${btn('ex:5','Tuyến trực')}${btn('ex:6','Tuyến robot')}`)}
      ${panel('06 · Lực đẩy / chỉ đọc',`<p>${source.temperature?Math.round(source.temperature)+' K · ảnh chụp Mk.II':'Mở từ Mk.II để nhận dữ liệu'}</p>
      ${telemetry(s,source).map(o=>`<div class="bank">D1${o.side} · ${o.bank} &nbsp; ● ● ● <b>${o.status}</b></div>`).join('')}
      <details><summary>Liên hệ hai mạn</summary>
      ${['P','M'].map(side=>`<p>Mạn ${side} · P30 → P1${side} → P2${side} → tản nhiệt → P1${side}
      <br>T30 → D30 → D1${side} / D2${side}<br>Thu thiết bị về D30 bằng robot. Chưa đo lưu lượng và khoảng hở.</p>`).join('')}</details>`)}
    </div>`
  }
  function render(){
    const t=traffic(s,blocks)
    const old=root.activeElement
    const sel=old?.id?'#'+old.id:old?.dataset.act?'[data-act="'+old.dataset.act+'"]':null
    root.innerHTML=`<style>${css}</style><main>
      <header><div><small>T-HUni &nbsp; / &nbsp; Mk.III</small><h1>Atlas nội thất <em>2D</em></h1></div>
      <form id="search"><input name="address" aria-label="Địa chỉ" placeholder="${home}" required><button>Tra cứu</button></form>
      ${select('role','Vai trò',roles,role)}
      ${close?btn('back','← Ngoại thất'):''}</header>
      <nav>${loadWalk?btn("walk","Khám phá 3D"):""}${pages.map((v,i)=>btn('tab:'+i,v,tab===i)).join('')}</nav>
      <div class="row bar"><code>T + ${num(s.seconds)} s</code>${btn('clock:900','+ 15 phút')}${btn('clock:28800','+ 8 giờ')}
      ${btn('pause',s.paused?'Tiếp tục':'Tạm ngưng',s.paused)}${btn('reset','Đặt lại lượt')}
      <span class="warn">${source.film?'Phim Mk.II · khóa thao tác vận hành':s.paused?'Đã tạm ngưng':''}</span></div>
      <div role="status">${notice||s.log[0]?.event||'Mô phỏng theo bước · '+blocks.size+' địa điểm · Chọn một vùng để bắt đầu'}</div>
      ${tab<2?maps():tab===2?routes(t):tab===3?operations(t):
        `<div class="layout">${panel('Tình huống · mỗi lần chọn bắt đầu lượt mới với 12.000 người',
          '<div class="cases">'+Object.entries(incidents).map(([k,v])=>btn('case:'+k,k+' · '+v)).join('')+'</div><p>Chọn Vận hành hoặc Tuyến đường để xem trạng thái sau thử nghiệm.</p>')}
        ${panel('Nhật ký lượt hiện tại',s.log.map(l=>`<p>+${l.time} s · ${l.event}</p>`).join('')||'Chưa có sự kiện.')}</div>`}
      <footer>T-HUni &nbsp; / &nbsp; Nghiên cứu bố trí · Kích thước theo mét · Mọi tuyến là phương án 2D</footer>
    </main>`
    const chart=root.querySelector('.chart')
    if(chart && chart.scrollWidth>chart.clientWidth){
      const target=chart.querySelector('[data-room="'+focus.room?.id+'"],[data-block="'+focus.b.id+'"]')
      const bounds=target?.getBoundingClientRect()
      const center=bounds?bounds.left+bounds.width/2-chart.getBoundingClientRect().left:chart.scrollWidth/2
      chart.scrollLeft=center-chart.clientWidth/2
    }
    if(sel)root.querySelector(sel)?.focus({preventScroll:true})
  }
  function savePlan(){
    const {p,b}=focus
    const data={...p,pressure:b.pressure,roles:Object.keys(roles).filter(r=>allowed(b,r)),
      links:p.rooms.map(r=>({id:r.id,doors:p.doors.filter(d=>d.a===r.id||d.to===r.id).map(d=>d.id)}))}
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
    a.download=p.prefix+'.json'
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),1000)
  }
  const locked=()=>source.film||s.paused
  function action(cmd,arg){
    const addr=focus.room?.id||focus.p.prefix
    if(cmd==='tab')tab=Number(arg)
    else if(cmd==='plan')tab=1
    else if(cmd==='whole')locate(focus.p.prefix)
    else if(cmd==='ex'){[,from,to,role]=examples[arg];tab=2}
    else if(cmd==='from'){from=addr;tab=2}
    else if(cmd==='to'){to=addr;tab=2}
    else if(cmd==='reverse')[from,to]=[to,from]
    else if(cmd==='dest')locate(to)
    else if(cmd==='export')savePlan()
    else if(source.film)notice='Hãy thoát phim để thay đổi lượt.'
    else if(cmd==='reset')s=initial(s.population)
    else if(cmd==='pause')s.paused=!s.paused
    else if(cmd==='case'){
      s=demonstrate(blocks,arg).s
      if(arg==='S03'){from='K04';to='K05';role='resident'}
    }
    else if(locked())notice='Đang tạm ngưng.'
    else if(cmd==='clock')advance(s,Number(arg))
    else if(cmd==='door'){
      const set=new Set(s.fault.doors)
      if(set.has(arg))set.delete(arg)
      else set.add(arg)
      s.fault.doors=[...set]
      record(s,arg+(set.has(arg)?' · bị chặn':' · đã thông'))
    }
    else if(cmd==='step'){
      if(source.busy||!stepLock(s))notice='Giữ nguyên khóa. Kiểm tra tuyến, vật cản và cảm biến.'
    }
    else if(cmd==='lot'){if(!moveLot(s,blocks))notice='Không chuyển lô. Kiểm tra đích và tình trạng G.'}
    else if(cmd==='return')sendReturn(s,blocks)
    else if(cmd==='backup'){
      if(role!=='crew'||s.backup&&s.fault.signal)notice='Kiểm tra quyền kíp trực và dữ liệu chính.'
      else {s.backup=!s.backup;record(s,'Điều hành · '+(s.backup?'C02':'C01'))}
    }
  }
  root.addEventListener('click',e=>{
    const item=e.target.closest('[data-act],[data-block],[data-cluster],[data-room]')
    if(!item)return
    notice=''
    const d=item.dataset
    if(d.act==='back')return close()
    if(d.act==='walk')return explore()
    if(d.act)action(...d.act.split(':'))
    if(d.block)locate(d.block,tab)
    if(d.cluster){group=d.cluster;focus.room=null}
    if(d.room)locate(d.room)
    render()
  })
  root.addEventListener('keydown',e=>{
    if(e.target.matches('g[role=button]')&&['Enter',' '].includes(e.key)){
      e.preventDefault()
      e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}))
    }
  })
  root.addEventListener('submit',e=>{
    e.preventDefault()
    const data=new FormData(e.target)
    const clean=k=>data.get(k).trim().toUpperCase()
    notice=''
    if(e.target.id==='search')locate(clean('address'))
    else if(['from','to'].every(k=>resolveAddress(blocks,clean(k)))){
      from=clean('from');to=clean('to')
    }else notice='Địa chỉ chưa hợp lệ. Vẫn giữ tuyến trước.'
    render()
  })
  root.addEventListener('change',e=>{
    const {id,value,checked}=e.target
    if(!id)return
    notice=''
    if(id==='role')role=value
    else if(id==='cut')cut=value
    else if(id==='zone'||id==='side'){
      if(id==='zone')zone=value
      else side=value
      cut=''
      const first=[...blocks.values()].find(match)
      if(!first){zone=side='';notice='Không có khối tương ứng. Đã bỏ bộ lọc.'}
      else if(!match(focus.b))locate(first.id,0)
    }
    else if(id==='block')locate(value,tab)
    else if(id==='level')locate(focus.b.id+'-'+levels(focus.b)[value].code)
    else if(id==='room')locate(value||focus.p.prefix)
    else if(id==='overlay')overlay=checked
    else if(locked())notice='Đang tạm ngưng.'
    else if(id==='population')s=initial(Number(value))
    else if(id==='clean')s.clean=checked
    else {
      s.fault[id]=id==='power'||id==='closed'?value:id==='edge'?checked&&'A-K04-K05':id==='smoke'?checked&&'H3P':checked
      const label=e.target.parentElement
      record(s,(e.target.type==='checkbox'?label.textContent:label.firstChild.textContent).trim()+' · '+(s.fault[id]===true?'bật':s.fault[id]||'tắt'))
    }
    render()
  })
  let walk,revision=0
  function suspend(){
    revision++
    walk?.dispose()
    walk=null
    root.querySelector('#walk-host')?.remove()
    root.querySelector('main').hidden=false
  }
  async function explore(address){
    if(!loadWalk||walk)return
    const job=++revision
    const button=root.querySelector('[data-act=walk]')
    button.textContent='Đang mở 3D…'
    try{
      const {openWalk}=await loadWalk()
      if(job!==revision)return
      const holder=document.createElement('div')
      holder.id='walk-host'
      root.querySelector('main').hidden=true
      root.append(holder)
      walk=openWalk(holder,{blocks,s,source,role,address:address||focus.room?.id||focus.p.prefix,
        itinerary:tab===2&&!address?{from,to}:null,exit:(id,message,as)=>{
          if(as)role=as
          suspend()
          if(id)locate(id)
          notice=message||''
          render()
          root.querySelector('[data-act=walk]').focus()
        }})
    }catch(error){
      suspend()
      notice='Không mở được 3D. Kiểm tra WebGL 2 hoặc tiếp tục dùng bản đồ.'
      console.warn(error)
      render()
    }
  }
  return {suspend,explore,refresh(data={}){source=data;render()}}
}
