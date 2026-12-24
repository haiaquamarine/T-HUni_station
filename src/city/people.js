import {address,ids,scenarios,venues,openAt,staffOnly,homes} from './plan.js'

const jobs=['repair','market','clinic','admin','kitchen','library','depot','school','intake','gym']
const children=[0,3,10,13,20,23,30,33,40,43,50,53,60,63,70,73,80]
export function population(n,seed=42){
  if(!scenarios.includes(n))throw Error('Quy mô ngoài bộ thử')
  return ids.flatMap((d,j)=>Array.from({length:n/12},(_,i)=>{
    const r=i%100,group=i%10
    const age=children.includes(r)?(r<=10?'nhỏ':'học sinh'):r>=90?'cao tuổi':'người lớn'
    const job=age==='nhỏ'?'nursery':age==='học sinh'?'school':age==='cao tuổi'?'park':
      jobs[(Math.floor(i/10)+i+j+seed)%jobs.length]
    return {id:d+'-'+String(i+1).padStart(4,'0'),d,i,age,job,house:d+'-'+(i-(group<6?group%3:0)),
      bed:i<1000?address(d,i):null,home:group<6?'family':'single',
      escort:children.includes(r)?i+1:null,night:group===9&&age==='người lớn',
      need:age==='cao tuổi'?'hỗ trợ':'thường',offset:(i*17+seed)%18}
  }))
}
export function exchange(people,a,b){
  const left=people.find(p=>p.id===a),right=people.find(p=>p.id===b)
  if(!left||!right||left.d!==right.d||left.home!==right.home||left.age!==right.age||
    left.home!=='single')return false
  ;[left.bed,right.bed]=[right.bed,left.bed]
  return true
}
export function schedule(p,t){
  const m=t%1440
  if(!p.bed)return 'unplaced'
  if(p.night)return m>=1320||m<360?'work-depot':m>=1308||m>=360&&m<372?'travelling':p.home
  if(m<408||m>=1260)return p.home
  const school=p.age==='nhỏ'||p.age==='học sinh'
  const escort=children.includes((p.i%100)-1)
  if(school||escort){
    if(m<420||m>=1010&&m<1022)return 'travelling'
    if(m<430||m>=1000&&m<1010)return school?p.job:'gate'
    if(school&&m<1000)return p.job
    if(school)return p.home
    if(escort&&m>=988&&m<1000)return 'travelling'
  }
  if(m<450+p.offset)return escort&&m<442?'travelling':p.home
  if(m<462+p.offset||m>=1022&&m<1034)return 'travelling'
  const meal=690+30*Math.floor(p.i%4)
  if(m>=meal-6&&m<meal+24)return m>=meal&&m<meal+18?'dining':'travelling'
  if(m<1022)return p.job==='park'?'park':'work-'+p.job
  if(m<1140)return p.home
  if(m<1152||m>=1248)return 'travelling'
  return ['park','stage','gym','library','market',p.home][(p.i+Math.floor(p.offset/3))%6]
}
export function serviceAllowed(id,role){
  if(!Object.hasOwn(venues,id))return false
  if(role==='cargo')return id==='depot'
  if(!['guest','resident','crew','aid'].includes(role))return false
  if(staffOnly.includes(id))return role==='crew'
  return role!=='guest'||![...homes,'nursery','school','counsel'].includes(id)
}
// Bookings are half-open intervals. The same physical hall cannot host parallel programmes.
export function reserve(book,{id,who,d,start,role='resident',event='',closed=false,exit=false}){
  const v=venues[id]
  if(!ids.includes(d)||!who||!Number.isSafeInteger(start)||start<0||!serviceAllowed(id,role))return 'Từ chối'
  if(closed||!openAt(v,start)||start%1440+v.slot>v.close)return 'Đóng cửa'
  const end=start+v.slot
  const overlaps=book.filter(b=>b.start<end&&b.end>start)
  if(overlaps.some(b=>b.who===who))return 'Trùng lịch'
  const same=book.filter(b=>b.id===id&&b.d===d)
  if(id==='stage'&&same.some(b=>(b.event!==event||b.start!==start)&&b.start<end+20&&b.end+20>start))
    return 'Trùng phòng'
  if(overlaps.filter(b=>b.id===id&&b.d===d).length>=Math.floor(v.cap/(exit?2:1)))return 'Chờ'
  book.push({id,d,who,start,end,event,role})
  return 'Đã nhận'
}
export function attendance(book,d,id,t){
  const list=book.filter(b=>b.d===d&&b.id===id&&b.start<=t)
  const out=list.filter(b=>b.end<=t).length
  return {in:list.length,out,inside:list.length-out}
}
export function census(people,t,fault={},book=[]){
  const current=new Map(book.filter(b=>b.start<=t&&t<b.end).map(b=>[b.who,b]))
  const counts={},byDistrict={},positions=new Map(),held={}
  for(const b of current.values())held[b.d+b.id]=(held[b.d+b.id]||0)+1
  for(const p of people){
    const reserved=current.get(p.id)
    const wanted=reserved?.id||schedule(p,t)
    const local=byDistrict[p.d]??={}
    const v=venues[wanted]
    let place=wanted
    if(!p.bed)place='unplaced'
    else if(p.d===fault.closed)place='refuge'
    else if(fault.door===p.bed)place='trapped'
    else if(fault.jam)place=p.home
    else if(wanted.startsWith('work-')){
      const duty=wanted.slice(5)
      if(!openAt(venues[duty],t)||fault.service===duty)place=p.home
    }else if(v&&!homes.includes(wanted)){
      const cap=fault.exit&&wanted==='stage'?v.cap/2:v.cap
      if(!openAt(v,t)||fault.service===wanted)place=p.home
      else if(reserved)held[p.d+wanted]--
      else if((local[wanted]||0)+(held[p.d+wanted]||0)>=cap)place='queue'
    }
    counts[place]=(counts[place]||0)+1
    local[place]=(local[place]||0)+1
    positions.set(p.id,place)
  }
  return {counts,byDistrict,positions}
}
