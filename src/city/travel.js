import {route,station} from '../interior/network.js'
import {legacyHome} from './plan.js'

// Discrete itinerary in seconds. Track identifiers are inherited from Mk.III.
// No physical link through the rotating hub is asserted.
export function itinerary(blocks,d,to,minute,fault={},role='resident',assisted=false){
  const start=legacyHome(d),local=to===d
  const targets=local?[start,d+'-L06-R01']:[start,station[d],to]
  const segments=[],speed=assisted?.8:1.25
  let clock=minute*60
  function leg(kind,from,to,track,m,seconds,capacity){
    seconds=Math.ceil(seconds)
    segments.push({kind,from,to,track,m,start:clock,end:clock+seconds,capacity,
      frame:kind==='Bộ'?'atlas':'ship',continuous:false})
    clock+=seconds
  }
  if(role==='cargo'||fault.jam)return {error:'Cửa khóa hoặc sai tuyến khách'}
  const parts=targets.slice(1).map((next,i)=>route(blocks,targets[i],next,role,fault))
  const bad=parts.find(p=>p.error)
  if(bad)return {error:bad.error}
  const core=parts[0].out.at(-1)
  const track=core.endsWith('B')?'B':'A'
  leg('Bộ',start,core,track,84,84/speed)
  if(local){
    leg('Cửa',core,core,track,0,20)
    leg('Thang',core,parts[0].into[0],track,18,24,12)
  }else{
    // Keep the selected entrance at K, even if the second path changes platforms.
    const edges=parts.flatMap(p=>p.legs)
    leg('Nối',core,d,track,0,45)
    let prev=track
    for(const e of edges){
      if(e.track!==prev)leg('Đổi',e.from,e.from,e.track,360,360/speed)
      const train=e.kind==='Đường tàu'
      const headway=train?180:60
      const wait=(headway-clock%headway)%headway
      if(wait)leg('Chờ',e.from,e.from,e.track,0,wait)
      leg('Cửa',e.from,e.from,e.track,0,20)
      leg(train?'Tàu':e.kind==='Trục nâng'?'Thang':'Cầu',e.from,e.to,e.track,e.m,
        e.m/(train?20:e.kind==='Trục nâng'?8:speed),train?60:12)
      prev=e.track
    }
  }
  leg('Bộ',local?parts[0].into[0]:to,targets.at(-1)+'/V',segments.at(-1).track,65,65/speed)
  const seconds=clock-minute*60
  const byKind=k=>segments.filter(s=>k.includes(s.kind)).reduce((a,s)=>a+s.end-s.start,0)
  const waiting=byKind(['Chờ','Cửa']),transfer=byKind(['Đổi','Nối'])
  return {from:d,to,segments,seconds,waiting,transfer,moving:seconds-waiting-transfer}
}
export function board(trip,count){
  if(trip.error||!Number.isSafeInteger(count)||count<1)throw Error('Lượt không hợp lệ')
  const aboard=Math.min(count,...trip.segments.filter(l=>l.capacity).map(l=>l.capacity))
  return {...trip,aboard,queue:count-aboard,depart:trip.segments[0].start}
}
export function position(trip,t){
  const leg=trip.segments.find(l=>l.start<=t&&l.end>t)
  const arrived=t>=trip.depart+trip.seconds
  return {leg,arrived,progress:leg?(t-leg.start)/(leg.end-leg.start):Number(arrived),
    onBoard:leg?.capacity?trip.aboard:0,off:arrived?trip.aboard:0,queue:trip.queue}
}
export function coverage(blocks,d,provider,minute,fault={},n=1000){
  const path=itinerary(blocks,d,provider,minute,fault)
  if(path.error)return {provider,error:path.error,spare:0}
  return {provider,seconds:path.seconds,changes:path.segments.filter(l=>l.kind==='Đổi').length,
    spare:Math.max(0,144-Math.ceil(14*n/100))}
}
