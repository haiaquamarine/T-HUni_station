import {pad,resolveAddress,doorPath} from './layout.js'

export const roles={guest:'Khách',resident:'Cư dân',crew:'Kíp trực',aid:'Y tế',cargo:'Hàng G',robot:'Robot'}
export const stops=Array.from({length:13},(_,i)=>'K'+pad(i))
const branches=[
 'C03 C04','C01','H1P H1M C02','H2P H2M','H3P H3M H71','H4P H4M H70 H72',
 'H5P H5M A1P A1M','H6P H6M A2P A2M A50 H73','A3P A3M A51','A4P A4M F05',
 'F01 F02 F03 F04 F06','P30','T30'
]
export const station=Object.fromEntries(branches.flatMap((s,i)=>s.split(' ').map(id=>[id,stops[i]])))
const robotLinks=['C04 N02','N02 N01','T30 D30']
for(const s of ['P','M']){
  for(const id of ['P1','P2'])robotLinks.push('P30 '+id+s)
  for(const id of ['T1','T2'])robotLinks.push('T30 '+id+s)
  for(const id of ['D1','D2'])robotLinks.push('D30 '+id+s)
}
export function allowed(b,role) {
  if(!b||!Object.hasOwn(roles,role))return false
  if(b.pressure==='V')return role==='robot'
  if (role==='robot')return ['C04','T30','P30'].includes(b.id)
  if (role==='cargo')return ['HAB','AGR','KEEL','FRT'].includes(b.zone)
  if(role==='crew')return true
  if(['CMD','PWR','TANK'].includes(b.zone)||['F04','F05','F06','F03','H72','A50'].includes(b.id))return false
  return b.type!=='RES'||role!=='guest'
}
const distance=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.z-b.z)+Math.abs(a.y-b.y)
export function network(blocks,role,fault={}) {
  const graph=new Map()
  const active=id=>allowed(blocks.get(id),role)&&id!==fault.closed&&id!==fault.smoke&&
    !(fault.farm && id==='A2M')
  function connect(a,b,track,kind,metres) {
    if(!active(a)||!active(b)||track===fault.power)return
    if(fault.edge===track+'-'+a+'-'+b||fault.edge===track+'-'+b+'-'+a)return
    const m=metres??distance(blocks.get(a),blocks.get(b))
    for(const [from,to] of [[a,b],[b,a]]){
      if(!graph.has(from))graph.set(from,[])
      graph.get(from).push({from,to,track,kind,m})
    }
  }
  if(role==='robot'){
    for(const pair of robotLinks){
      const [a,b]=pair.split(' ')
      connect(a,b,'R','Robot')
    }
    return graph
  }
  for(const track of role==='cargo'?['G']:['A','B']){
    for(let i=1;i<stops.length;i++)connect(stops[i-1],stops[i],track,'Đường tàu')
    for(const [id,k] of Object.entries(station)) {
      const b=blocks.get(id)
      const y=track==='G'?-650:-500,z=track==='A'?180:track==='B'?-180:0
      connect(id,k,track,'Trục nâng',distance(b,{x:blocks.get(k).x,y,z}))
    }
    if(track!=='G') for(let i=1;i<6;i++)for(const sign of ['P','M'])
      connect('H'+i+sign,'H'+(i+1)+sign,track,track==='A'?'Cầu L01':'Cầu L08')
  }
  return graph
}

// A station is a transfer node. Different track labels do not imply open doors.
export function route(blocks,origin,destination,role='resident',fault={}) {
  const start=resolveAddress(blocks,origin),end=resolveAddress(blocks,destination)
  const fail=error=>({error,legs:[],metres:null})
  if(!start||!end)return fail('Không tìm thấy địa chỉ')
  const a=start.b.id,b=end.b.id
  for(const stop of [start,end]){
    if(!allowed(stop.b,role))return fail('Không có quyền vào '+stop.b.id)
    if([fault.closed,fault.smoke].includes(stop.b.id)||fault.farm&&stop.b.id==='A2M')return fail('Cô lập '+stop.b.id)
    if(role==='cargo'&&a==='F05'&&['AGR','HAB'].includes(end.b.zone))
      return fail('Hàng trả phải qua kiểm tra tại F04')
    if(stop.room&&stop.b.type==='STA'&&stop.p.level.n===1&&role!=='crew')
      return fail('Tầng kỹ thuật chỉ dành cho kíp trực')
    if(stop.room&&stop.b.type==='RES'&&stop.p.level.n===0&&role==='cargo'&&
      !['R01','R02'].includes(stop.room.code))return fail('Dừng ở kho giao nhận')
    if(stop.b.type==='STA'&&stop.room&&((role==='cargo')!==(stop.p.level.n===0)))return fail('Sai tầng chuyển tuyến')
    if(role==='cargo'&&stop.room&&['IN','RES'].includes(stop.b.type)&&stop.p.level.n!==0)return fail('Chỉ giao hàng tại L00')
    if(stop.room && stop.b.type==='IN' && stop.p.level.n===2 &&
        [1,2,5,6].includes(Number(stop.room.code.slice(1))))return fail('Phải qua khóa, dùng bảng Sân 07')
  }
  const graph=network(blocks,role,fault)
  const distances=new Map([[a,0]]), prev=new Map(),todo=new Set([a])
  while(todo.size){
    const here=[...todo].sort((i,j)=>distances.get(i)-distances.get(j))[0]
    todo.delete(here)
    if(here===b)break
    for(const leg of graph.get(here)||[]){
      if(here===a&&!local(start,leg)||leg.to===b&&!local(end,leg))continue
      const cost=distances.get(here)+leg.m
      if(cost>=(distances.get(leg.to)??Infinity))continue
      prev.set(leg.to,leg)
      distances.set(leg.to,cost)
      todo.add(leg.to)
    }
  }
  if(!distances.has(b))return fail('Mất kết nối')
  const legs=[]
  for(let k=b;k!==a;k=prev.get(k).from)legs.unshift(prev.get(k))
  function local(stop,edge){
    if(!stop.room)return [stop.p.prefix]
    const cores=edge?.track==='B'?[stop.p.coreB]:edge?.track==='A'?[stop.p.coreA]:[stop.p.coreA,stop.p.coreB]
    return cores.map(id=>doorPath(stop.p,stop.room.id,id,new Set(fault.doors))).find(Boolean)
  }
  let out=local(start,legs[0]),into=local(end,legs.at(-1))
  if(a===b&&start.room&&end.room){
    // A transfer between floors must use the same available lift at both ends.
    const common=['A','B'].filter(track=>track!==fault.power)
      .find(track=>local(start,{track})&&local(end,{track}))
    if(!common)return fail('Không có lõi chung khả dụng')
    out=local(start,{track:common})
    into=local(end,{track:common})
  }
  if(!out||!into)return fail('Không có đường qua cửa tới lõi tương ứng')
  const train=legs.filter(l=>l.kind==='Đường tàu')
  const rail=train.reduce((t,l)=>t+l.m,0)
  return {legs,metres:distances.get(b),out,into:into.reverse(),rail,
    railSeconds:rail/20+Math.max(0,train.length-1)*20}
}
