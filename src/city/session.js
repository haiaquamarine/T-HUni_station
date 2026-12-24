import {population,exchange,reserve} from './people.js'
import {scenarios,ids,at,venues} from './plan.js'
import {transact,batch,collect} from './supply.js'

export function fresh(n=12000){
  return {version:1,n,seed:42,d:'H3P',t:540,focus:'plaza',fault:{},book:[],swaps:[],lot:batch(),
    folded:true,privateDoor:false,blind:false,outage:false,event:false,gray:false}
}
// Rebuild balances from transactions. Never trust a saved stock total.
export function restore(blocks,raw){
  const o=JSON.parse(raw),s=fresh(o.n)
  const bad=()=>{throw Error('Bản lưu sai định dạng hoặc số dư')}
  if(o.version!==1||!ids.includes(o.d)||!at(o.focus)||!scenarios.includes(o.n)||o.seed!==42||
    !Number.isSafeInteger(o.t)||o.t<0||o.t>1e9)bad()
  for(const k of ['d','focus','t','folded','privateDoor','blind','outage','event','gray']){
    if(typeof o[k]!==typeof s[k])bad()
    s[k]=o[k]
  }
  const people=population(s.n)
  for(const pair of o.swaps){
    if(!exchange(people,...pair))bad()
    s.swaps.push(pair)
  }
  for(const b of o.book){
    if(!people.some(p=>p.id===b.who&&p.d===b.d&&p.bed)||b.role!=='resident'||
      b.event!==''||!Object.hasOwn(venues,b.id)||reserve(s.book,b)!=='Đã nhận')bad()
    if(!Number.isInteger(b.end)||b.end<b.start||b.end>s.book.at(-1).end)bad()
    s.book.at(-1).end=b.end
  }
  for(const l of o.lot.log){
    if(l.t>o.t||!people.some(p=>p.id===l.worker)||typeof l.key!=='string')bad()
    transact(blocks,s.lot,{...l,reject:l.quality==='cách ly'})
  }
  for(const r of o.lot.receipts){
    if(r.t>o.t||r.who!=='H3P-0375'||collect(s.lot,r)!=='Đã nhận 1 kg')bad()
  }
  if(JSON.stringify(s.lot)!==JSON.stringify(o.lot))bad()
  for(const key of ['block','jam','absent','exit'])if(typeof o.fault[key]==='boolean')s.fault[key]=o.fault[key]
  if(['G','A'].includes(o.fault.power))s.fault.power=o.fault.power
  if([...ids,'K05'].includes(o.fault.closed))s.fault.closed=o.fault.closed
  if(Object.hasOwn(venues,o.fault.service))s.fault.service=o.fault.service
  if(o.fault.edge==='A-K04-K05')s.fault.edge=o.fault.edge
  return {s,people}
}
