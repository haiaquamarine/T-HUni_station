import {route,stops} from './network.js'

export const incidents={
 S01:'Tuyến sân bận',S02:'Kẹt cửa nguồn',S03:'Đứt tuyến A · K04–05',
 S04:'Khói tại H3P',S05:'Mất nơi trú H3P-A',S06:'Cô lập A2M và nước hồi',
 S07:'Đổi sang phim',S08:'Mất cảm biến khóa',S09:'Khách vào vùng cấm',S10:'Tranh chấp hàng G'
}
export const lockNames=['Nghỉ','Chờ nguồn','Đón','Cách ly','Bàn giao']
export function initial(population=12000){
  return {population,seconds:0,boarded:0,fault:{},lock:0,inside:0,delivered:0,paused:false,
    lot:0,returnWaiting:false,clean:false,backup:false,lastData:0,log:[]}
}
export function record(s,event){
  s.log.unshift({time:s.seconds,event})
  s.log.length=Math.min(s.log.length,40)
}
export function lockStatus(s){
  const unknown=!!s.fault.sensor
  return {name:unknown?'Chưa rõ · gọi hỗ trợ':lockNames[s.lock],
    source:unknown?null:s.lock===2,target:unknown?null:s.lock===4,
    occupied:s.inside}
}
export function stepLock(s){
  if(s.paused||s.fault.sensor||s.fault.busy||s.fault.smoke==='F01')return false
  if(s.fault.doors?.some(id=>id.startsWith('F01-L02-D00')&&['1','2'].includes(id.at(-1))))return false
  if(s.lock===2 && s.fault.obstacle)return false
  if(s.lock===1)s.inside=1
  if(s.lock===4){s.inside=0;s.delivered++}
  s.lock=(s.lock+1)%5
  record(s,'Khóa 07 · '+lockNames[s.lock])
  return true
}
export function budget(population,fault={}){
  const water=population*.02
  const recovery=fault.farm ? .8 : .9
  return {population,beds:12000,free:12000-population,water,recovery,
    loss:Math.round(water*(1-recovery)*10)/10,
    crops:(fault.farm?7:8)*96000,civilPower:null}
}
export function shelters(s,blocks){
  const residents=Math.min(1000,Math.ceil(s.population/12))
  let missing=Math.max(0,residents-(s.fault.refuge?600:1200))
  const transfers=[]
  for(const target of ['H2P','H4P']){
    if(!missing||route(blocks,'H3P',target,'resident',s.fault).error)continue
    const seats=Math.min(missing,1200-residents)
    transfers.push({target,seats})
    missing-=seats
  }
  return {residents,transfers,missing}
}
export const chain=['A2M','A51','K08','K04','H3P']
export function moveLot(s,blocks){
  if(s.paused||s.lot===chain.length-1||route(blocks,chain[s.lot],chain[s.lot+1],'cargo',s.fault).error)return false
  s.lot++
  record(s,'Lô AG-01 → '+chain[s.lot])
  return true
}
export function sendReturn(s,blocks){
  if(s.paused||s.returnDone)return false
  if(s.lot!==chain.length-1||!s.clean||route(blocks,'F03','F05','cargo',s.fault).error){s.returnWaiting=true;record(s,'RT-01 chờ G sạch');return false}
  s.returnWaiting=false;s.returnDone=true
  record(s,'RT-01 bàn giao F05')
  return true
}
export function advance(s,seconds){
  if(s.paused||!Number.isInteger(seconds)||seconds<=0)return
  const end=s.seconds+seconds
  const batch=Math.min(1200,Math.floor(s.population/3))
  // Book only future departures. Closing a line never undoes earlier boardings.
  for(let when=(Math.floor(s.seconds/60)+1)*60;when<=end;when+=60){
    const t=when%28800
    if(t===0)s.boarded=0
    else if(s.boarded<batch&&operating(s.fault,t%120?'B':'A'))
      s.boarded=Math.min(s.boarded+160,Math.min(batch,Math.floor(t*batch/900)))
  }
  s.seconds=end
  if(!s.fault.signal||s.backup)s.lastData=s.seconds
}
function operating(f,line){
  return f.power!==line&&!stops.includes(f.closed)&&!stops.includes(f.smoke)&&!f.edge?.startsWith(line+'-')
}
export function traffic(s,blocks) {
  const shift=Math.floor(s.seconds/28800)%3, t=s.seconds%28800
  const batch=Math.min(1200,Math.floor(s.population/3))
  const waitingAtStart=Math.min(batch,Math.floor(t*batch/900))
  const trains=[]
  for(const line of ['A','B']){
    const offset=line==='A'?0:60
    const index=Math.floor((t-offset)/120)
    const elapsed=t-offset-index*120
    const origin=stops[0],target=stops.at(-1)
    const open=operating(s.fault,line)
    const x0=blocks.get(origin).x,x1=blocks.get(target).x
    // Show the first train in each direction on a schematic shuttle loop.
    const length=x1-x0, dist=Math.max(0,t-offset)*20%(2*length)
    trains.push({line,open,index,elapsed,x:x0+Math.min(dist,2*length-dist),reverse:dist>length})
  }
  const boarded=s.boarded
  const queue=waitingAtStart-boarded
  const home=s.population-waitingAtStart
  const districts=Array.from({length:12},(_,i)=>({
    id:'H'+(1+Math.floor(i/2))+(i%2?'M':'P'),
    present:Math.floor(Math.min(home,12000)/12)+(i<Math.min(home,12000)%12?1:0)
  }))
  return {shift,queue,boarded,home,districts,unassigned:Math.max(0,home-12000),trains}
}
export function telemetry(s,source={}){
  return Array.from({length:8},(_,i)=>({bank:i+1,side:i<4?'P':'M',nozzles:3,
    status:source.hot?'Ngắt nhiệt':source.offline===i?'Cô lập':source.levels?Math.round(source.levels[i]*100)+'%':source.power==null?'Chưa nối Mk.II':'Yêu cầu '+source.power+'%'}))
}

// Repeatable demonstrations share the same transitions as the manual controls.
export function demonstrate(blocks,code) {
  const s=initial()
  const f=s.fault
  let outcome
  switch(code){
    case 'S01': f.busy=true;advance(s,5);stepLock(s);outcome='5 s · Tuyến bận · khóa '+lockStatus(s).name;break
    case 'S02': stepLock(s);stepLock(s);f.obstacle=true;stepLock(s);outcome='Vật cản · giữ '+lockStatus(s).name;break
    case 'S03': f.edge='A-K04-K05';outcome=route(blocks,'K04','K05','resident',f).legs[0].track+' thay A';break
    case 'S04': f.smoke='H3P';outcome=route(blocks,'K04','H3P','resident',f).error+' · '+traffic(s,blocks).districts.find(d=>d.id==='H3P').present+' người tại khu';break
    case 'S05': f.refuge=true;outcome=shelters(s,blocks).transfers.map(t=>t.target+' +'+t.seats).join(' · ');break
    case 'S06': f.farm=true;outcome=budget(s.population,f).crops+' m² · bù '+budget(s.population,f).loss+' m³/ngày';break
    case 'S07': moveLot(s,blocks);s.paused=true;advance(s,30);moveLot(s,blocks);outcome='Tạm ngưng · AG-01 tại '+chain[s.lot];break
    case 'S08': stepLock(s);stepLock(s);stepLock(s);f.sensor=true;stepLock(s);outcome=lockStatus(s).name+' · '+s.inside+' người';break
    case 'S09': outcome=['C01','D2P'].map(id=>route(blocks,'K01',id,'guest').error).join(' · ');break
    case 'S10': moveLot(s,blocks);moveLot(s,blocks);sendReturn(s,blocks);outcome='AG-01 tại '+chain[s.lot]+' · RT-01 chờ';break
    default: throw Error('Mã tình huống không hợp lệ')
  }
  record(s,code+' · '+outcome)
  return {code,outcome,s}
}
