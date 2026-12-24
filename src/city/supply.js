import {route} from '../interior/network.js'
import {ids} from './plan.js'

// Integer kilograms. Each step is atomic, transport is a real inventory account.
export const flow=[
  ['vườn','giữ',100,'Giữ lô','A2M'],
  ['giữ','G1',100,'Xuất từ A2M','A2M','A51'],
  ['G1','kiểm',100,'Nhận tại A51','A51'],
  ['kiểm','sạch',96,'Sơ chế','A51'],
  ['kiểm','loại',4,'Tách hao hụt','A51'],
  ['sạch','G2',96,'Xuất sạch','A51','H3P'],
  ['G2','kho',96,'Nhận tại L00','H3P'],
  ['kho','bếp',96,'Cấp bếp','H3P'],
  ['bếp','dùng',84,'Phục vụ','H3P'],
  ['bếp','trả',12,'Tách hàng trả','H3P'],
  ['trả','G3',12,'Chuyển trả','H3P','F04'],
  ['G3','thu',12,'Thu hồi tại F04','F04']
]
export function batch(){
  return {id:'AG-01',source:'A2M',unit:'kg',receipts:[],quality:'chờ',stock:{vườn:100},log:[],due:0}
}
export function transact(blocks,b,{key,t,worker,fault={},reject=false}){
  if(b.log.some(l=>l.key===key))return 'Đã ghi'
  const step=flow[b.log.length]
  if(!step||b.quality==='cách ly')return 'Kết thúc'
  if(!key||!Number.isSafeInteger(t)||t<0||t<b.due)return 'Chưa đến'
  if(!worker||fault.absent)return 'Thiếu người'
  let [from,to,kg,label,site,dest]=step
  if(fault.closed===site||(dest&&fault.closed===dest))return 'Cô lập'
  if((dest||from.startsWith('G'))&&fault.power==='G')return 'Mất G'
  let via=[],duration=0
  if(dest){
    const r=route(blocks,site,dest,'cargo',fault)
    if(r.error||r.legs.some(l=>l.track!=='G'))return 'Mất G'
    via=[site,...r.legs.map(l=>l.to)]
    duration=Math.ceil(r.metres/600)+2
  }
  if((b.stock[from]||0)<kg)return 'Thiếu hàng'
  if(b.log.length===3){
    b.quality=reject?'cách ly':'đạt'
    if(reject){to='cách ly';kg=100;label='Giữ tại A51'}
  }
  b.stock[from]-=kg
  b.stock[to]=(b.stock[to]||0)+kg
  b.due=t+duration
  b.log.push({key,t,worker,from,to,kg,label,site,dest:dest||site,via,quality:b.quality})
  return label
}
export function distribution(n,event=false,absent=0){
  return ids.map(d=>{
    const staff=Math.max(0,10-absent)
    const initial=1050,limit=Math.min(initial,staff*110)
    const orders=[['ưu tiên',Math.ceil(n/12*.1)],['thường',n/12-Math.ceil(n/12*.1)],
      ['sự kiện',event&&d==='H3P'?180:0]]
    let available=limit
    const lines=orders.map(([type,requested])=>{
      const served=Math.min(available,requested)
      available-=served
      return {type,requested,served,waiting:requested-served}
    })
    return {d,staff,lines,initial,remaining:initial-limit+available,
      short:lines.reduce((s,r)=>s+r.waiting,0)}
  })
}

export function collect(b,{who,d,t,fault={}}){
  if(d!=='H3P'||fault.closed===d||fault.service==='dining'||t%1440<360||t%1440>=1320)return 'Không phục vụ'
  if(!Number.isSafeInteger(t)||!who||b.quality!=='đạt'||!b.stock.dùng||t<b.log[8].t)return 'Chưa có hàng'
  if(b.receipts.some(r=>r.who===who))return 'Đã cấp trước đó'
  b.stock.dùng--
  b.stock.cấp=(b.stock.cấp||0)+1
  b.receipts.push({who,d,t,kg:1})
  return 'Đã nhận 1 kg'
}
