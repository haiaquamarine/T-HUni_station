import {ids,scenarios} from './plan.js'

// S13. Internal units are integer millilitres, grams, Wh and individual parts.
// These are synthetic service budgets. A positive balance is not a safety rating.
export const cases={base:'Cơ sở',scarce:'Thiếu nguồn',outage:'Gián đoạn dài',repair:'Phục hồi'}
export const resources={
  water:['Nước dịch vụ','mL'],gas:['Khí quy đổi','g'],food:['Khẩu phần','g'],
  feed:['Dinh dưỡng','g'],power:['Điện','Wh'],heat:['Nhiệt tích','Wh'],
  waste:['Chất thải','g'],parts:['Phụ tùng','cái']
}
export const keys=Object.keys(resources)
export const spec={
  version:1,seed:42,year:365,tolerance:0,
  // per resident and day
  water:20000,gas:1000,food:1000,energy:60000,
  // per district and day
  garden:48000,gardenWh:57600,capacityWh:68000000,radiatorWh:66000000,
  crop:1100000,wasteCapacity:280000,feedPerKg:20,wastePerKg:250,
  spareDepot:3000,recovery:90,gasRecovery:98,heatLimit:12000000,wasteLimit:5000000,
  initial:{water:24000000000,gas:240000000,food:30000000,feed:60000000,power:12000000,
    heat:0,waste:0,parts:140}
}
const zeros=()=>Object.fromEntries(keys.map(k=>[k,0]))
export function waterTrial(n,rate=90){
  const request=n*spec.water,returned=Math.floor(request*rate/100)
  return {request,returned,makeup:request-returned}
}
export function initial(n=12000,scenario='base',options={}){
  const {seed=spec.seed,rate=spec.recovery,steps=1,loss='none'}=options
  if(!scenarios.includes(n)||!Object.hasOwn(cases,scenario)||!Number.isInteger(rate)||rate<0||rate>100||
    !Number.isInteger(seed)||seed<0||seed>65535||![1,4].includes(steps)||
    !['none','farm','power','maintenance'].includes(loss))throw Error('Bộ tham số không hợp lệ')
  return {version:spec.version,n,scenario,seed,rate,steps,loss,day:0,first:null,firstService:null,
    hours:0,firstRecovery:null,depot:spec.spareDepot,events:{maintenance:0,repaired:0,delivery:0,missed:0},
    zones:ids.map(id=>({id,stock:{...spec.initial},low:{...spec.initial},high:{...spec.initial},
      input:zeros(),output:zeros(),missing:zeros(),down:zeros(),first:{},last:{},
      minStaff:10,raw:0,discard:0,reclaimed:0}))}
}
// Schedule events at the start of a day, before subdividing continuous flows.
export function conditions(s,day,i){
  const failure=s.scenario==='outage'||s.scenario==='repair'
  const stopped=failure&&day>=60&&(s.scenario==='outage'||day<120)
  const scarce=s.scenario==='scarce'
  const simultaneous=stopped||s.loss==='maintenance'
  const farm=(stopped||s.loss==='farm')&&i===4
  const cut=stopped||s.loss==='power'
  return {rate:scarce?80:s.rate,farm,staff:simultaneous?7:10,shipment:!stopped,
    supply:cut?34000000:scarce?56000000:spec.capacityWh,
    due:(day+s.seed+i*7)%30===0,delivery:(day+s.seed+i*7)%45===0}
}
function record(s,z,k,t,hours,missing,before){
  if(!missing)return
  z.missing[k]+=missing;z.down[k]+=hours
  z.first[k]??=t;z.last[k]=t
  const incident={day:s.day+1,hour:t%24,district:z.id,key:k,missing,before,after:z.stock[k]}
  if(!s.first||s.first.day===incident.day&&s.first.hour>incident.hour)s.first=incident
  if(!s.firstService||s.firstService.day===incident.day&&s.firstService.hour>incident.hour)s.firstService=incident
}
// Opening stock and physical flows are recorded separately from unmet demand.
function post(z,k,incoming,outgoing){
  z.input[k]+=incoming;z.output[k]+=outgoing
  const total=z.stock[k]+=incoming-outgoing
  if(total<0||!Number.isSafeInteger(total))throw Error('Sai sổ '+z.id+' '+k)
  if(total<z.low[k])z.low[k]=total
  if(total>z.high[k])z.high[k]=total
}
function supply(z,k,demand,available){
  const served=Math.min(z.stock[k]+available,demand)
  post(z,k,available,served)
  return demand-served
}
function loop(z,k,want,percent){
  // At most the opening stock is dispensed. Return flows arrive after use.
  const delivered=Math.min(z.stock[k],want)
  post(z,k,Math.floor(delivered*percent/100),delivered)
  return want-delivered
}
function district(s,z,c){
  const day=s.day+1,n=s.n/ids.length,h=24/s.steps
  const opening=z.stock.parts
  if(c.delivery){
    if(c.shipment&&s.depot>0){s.depot--;post(z,'parts',1,0);s.events.delivery++}
    else s.events.missed++
  }
  const disabled=c.due&&z.stock.parts===0
  if(c.due){
    s.events.maintenance++
    if(z.stock.parts){post(z,'parts',0,1);s.events.repaired++}
  }
  z.minStaff=Math.min(z.minStaff,c.staff)
  let mask=0
  for(let j=0;j<s.steps;j++){
    const t=s.day*24+j*h
    const request=(n*spec.energy+spec.gardenWh)/s.steps
    const cap=Math.floor(c.supply*(disabled ? .5 : 1)/s.steps)
    const generation=Math.min(cap,request+spec.initial.power-z.stock.power)
    const powerBefore=z.stock.power
    const lost=supply(z,'power',request,generation)
    const used=request-lost
    const ratio=used/request
    const wasteBefore=z.stock.waste,heatBefore=z.stock.heat
    const gasBefore=z.stock.gas,waterBefore=z.stock.water
    const water=loop(z,'water',n*spec.water/s.steps,Math.floor(c.rate*ratio))
    const plants=supply(z,'water',spec.garden/s.steps,0)
    const gas=loop(z,'gas',n*spec.gas/s.steps,Math.floor(spec.gasRecovery*ratio))
    // Process yesterday's waste before today's harvest. Nutrient recovery is a
    // subset of processed waste, not an independent external feed.
    const processed=Math.min(wasteBefore,Math.floor(spec.wasteCapacity*ratio/s.steps))
    const recovered=Math.floor(processed*7/100)
    const feedBefore=z.stock.feed
    const foodBefore=z.stock.food,wanted=n*spec.food/s.steps
    const plan=Math.min((c.farm?0:spec.crop)*ratio/s.steps,spec.initial.food+wanted-foodBefore)
    const need=Math.floor(plan*spec.feedPerKg/1000)
    const feed=supply(z,'feed',need,recovered)
    const crop=Math.floor((need-feed)*1000/spec.feedPerKg)
    const made=Math.min(crop,Math.max(0,spec.initial.food+wanted-foodBefore))
    const issued=Math.min(foodBefore+made,wanted,c.staff*110000/s.steps)
    post(z,'food',made,issued)
    const wasteIn=Math.floor(issued*spec.wastePerKg/1000)+crop-made
    post(z,'waste',wasteIn,processed)
    z.reclaimed+=recovered;z.discard+=processed-recovered
    z.raw+=crop
    post(z,'heat',used,Math.min(heatBefore+used,spec.radiatorWh/s.steps))
    const failures={power:lost,water:water+plants,gas,food:wanted-issued,feed,
      heat:Math.max(0,z.stock.heat-spec.heatLimit),waste:Math.max(0,z.stock.waste-spec.wasteLimit),
      parts:disabled?1:0}
    const before={power:powerBefore,water:waterBefore,gas:gasBefore,food:foodBefore,feed:feedBefore,
      waste:wasteBefore,heat:heatBefore,parts:opening}
    for(const k of keys)if(failures[k]){
      record(s,z,k,t,h,failures[k],before[k]);mask|=1<<j
    }
  }
  return mask
}
export function advance(s,days){
  if(!Number.isInteger(days)||days<0||s.day+days>30*spec.year)throw Error('Khoảng thời gian ngoài phép thử')
  if(!s.day&&days&&s.n>12000)s.first={day:1,hour:0,district:'H1P',key:'beds',missing:s.n/12-1000,before:1000,after:1000}
  for(let i=0;i<days;i++){
    let mask=0
    for(const [j,z] of s.zones.entries())mask|=district(s,z,conditions(s,s.day+1,j))
    for(let j=0;j<s.steps;j++)if(mask&(1<<j))s.hours+=24/s.steps
    else if(s.firstService&&!s.firstRecovery&&(s.day*24+j*24/s.steps)>(s.firstService.day-1)*24+s.firstService.hour)s.firstRecovery={day:s.day+1,hour:j*24/s.steps}
    s.day++
  }
  return s
}
export function audit(s){
  const total=zeros(),input=zeros(),output=zeros(),missing=zeros(),down=zeros()
  if(s.zones.length!==ids.length)throw Error('Thiếu khu')
  s.zones.forEach((z,i)=>{
    if(z.id!==ids[i]||z.reclaimed+z.discard!==z.output.waste||z.raw*spec.feedPerKg!==z.output.feed*1000)
      throw Error('Sai chuyển đổi '+z.id)
    for(const k of keys){
      for(const v of [z.stock[k],z.input[k],z.output[k],z.missing[k],z.down[k]])
        if(!Number.isSafeInteger(v)||v<0)throw Error('Sai đơn vị '+k)
      if(Math.abs(spec.initial[k]+z.input[k]-z.output[k]-z.stock[k])>spec.tolerance)
        throw Error('Không cân bằng '+k)
      total[k]+=z.stock[k];input[k]+=z.input[k];output[k]+=z.output[k];missing[k]+=z.missing[k];down[k]+=z.down[k]
    }
  })
  for(const k of keys)if(total[k]!==ids.length*spec.initial[k]+input[k]-output[k])throw Error('Sai tổng '+k)
  if(s.depot<0||s.depot+total.parts+output.parts!==spec.spareDepot+ids.length*spec.initial.parts||
    input.parts!==s.events.delivery||output.parts!==s.events.repaired)throw Error('Sai kho phụ tùng')
  return {total,input,output,missing,down}
}
export function restoreMission(raw){
  const s=JSON.parse(raw)
  const original=initial(s.n,s.scenario,s)
  if(s.version!==spec.version||!Number.isInteger(s.day)||s.day<0||s.day>30*spec.year)throw Error('Sai phiên bản hoặc ngày')
  audit(s)
  // Compare with a deterministic replay, including event counters and extrema.
  if(JSON.stringify(advance(original,s.day))!==JSON.stringify(s))throw Error('Bản lưu không khớp nhật ký')
  return s
}
export function report(s){
  const ledger=audit(s)
  return {n:s.n,day:s.day,scenario:s.scenario,first:s.first,firstService:s.firstService,
    hours:s.hours,zoneHours:ledger.down,firstRecovery:s.firstRecovery,events:s.events,
    total:ledger.total,missing:ledger.missing,depot:s.depot,minStaff:Math.min(...s.zones.map(z=>z.minStaff)),
    low:Object.fromEntries(keys.map(k=>[k,Math.min(...s.zones.map(z=>z.low[k]))])),
    high:Object.fromEntries(keys.map(k=>[k,Math.max(...s.zones.map(z=>z.high[k]))])),
    bedsMissing:Math.max(0,s.n-12000),status:s.first?'violation':'no-observed-gap',autonomy:null}
}
