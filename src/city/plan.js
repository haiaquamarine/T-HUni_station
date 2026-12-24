import {pad} from '../interior/layout.js'
import {station} from '../interior/network.js'

export const ring={radius:320,outer:328,width:120,rpm:1.25,massKg:200_000_000,rampSec:7200}
export const districts=[
  ['Tín hiệu',0x71caff,'Liên lạc'],['Đồng Tâm',0xff995c,'Chế tạo'],
  ['Thiên Hà',0x51e6d1,'Học tập'],['An Nhiên',0xd4abff,'Phục hồi'],
  ['Mầm Xanh',0xbfe875,'Ẩm thực'],['Hải Đăng',0xffcd68,'Điều phối']
].flatMap(([name,color,focus],i)=>['P','M'].map(side=>{
  const id='H'+(i+1)+side
  return {id,name,color,focus,station:station[id],direction:side==='P'?1:-1}
}))
export const ids=districts.map(d=>d.id)
export const scenarios=[9600,12000,15000]
export const time=t=>pad(Math.floor(t/60)%24)+':'+pad(t%60)
export const legacyHome=d=>d+'-L03-G13-R04'
export function address(d,i){
  return d+'-L'+pad(2+Math.floor(i/250))+'-G'+pad(1+Math.floor(i%250/10))+'-R'+pad(1+i%10)
}

// Each row is one capacity pool. A storefront is a representative bay of the pool.
const rows=[
  // key, label, legacy level, net m², concurrent places, opening hours, slot minutes, unit
  ['single','Căn cá nhân','02',12000,400,0,24,1440,'giường'],
  ['family','Căn gia đình','03',21000,600,0,24,1440,'giường'],
  ['nursery','Nhà trẻ','06',520,32,7,17,600,'chỗ'],
  ['school','Học viện','06',1500,144,7,17,600,'ghế'],
  ['market','Chợ quỹ đạo','01',880,32,6,22,15,'lượt'],
  ['dining','Nhà ăn','07',1300,250,6,22,30,'ghế'],
  ['kitchen','Bếp trung tâm','07',640,250,5,22,30,'suất'],
  ['repair','Xưởng sửa','01',380,6,8,18,60,'bàn'],
  ['clinic','Phòng khám','08',360,4,6,22,30,'theo dõi'],
  ['counsel','Tư vấn','08',160,2,8,18,30,'phòng'],
  ['admin','Hành chính','01',240,8,8,17,15,'quầy'],
  ['library','Thư viện','06',610,64,7,22,60,'ghế'],
  ['gym','Nhà thể thao','07',1020,48,5,23,60,'chỗ'],
  ['stage','Nhà hát','07',900,120,9,22,90,'ghế'],
  ['intake','Tiếp nhận y tế','08',200,8,0,24,15,'lượt'],
  ['depot','Kho giao nhận','00',1200,10,0,24,30,'kiện']
]
export const shops=rows.map(([id,name,level,net,cap,open,close,slot,unit],i)=>({
  id,name,level,net,cap,open:60*open,close:60*close,slot,unit,
  side:i%2?1:-1,z:42-12*Math.floor(i/2)
}))
export const venues=Object.fromEntries(shops.map(v=>[v.id,v]))
export const landmarks=[
  {id:'station',name:'Ga trung chuyển',z:51,x:0},
  {id:'plaza',name:'Quảng trường',z:21,x:0},
  {id:'park',name:'Vườn trên vành',z:-19,x:0}
]
export const places=[...landmarks,...shops]
export const at=id=>places.find(p=>p.id===id)
export const openAt=(v,t)=>t%1440>=v.open&&t%1440<v.close
export const staffOnly=['kitchen','depot']
export const homes=['family','single']
export const shared=[
  ['H70','04','Điều trị',40,2400,1440],['H71','04','Giảng đường',300,1800,120],
  ['H73','02','Thư viện ảnh',120,1200,60]
]
export function inventory(d){
  const gross=Math.floor(2*Math.PI*ring.radius*ring.width)
  const reserved=Math.ceil(.4*gross)
  const pools=shops.map(v=>({...v,address:d+'/V/'+v.id,legacy:d+'-L'+v.level,
    gross:Math.ceil(v.net/.8),daily:Math.floor((v.close-v.open)/v.slot)*v.cap,
    people:station[d]+'/AB',goods:d+'-L00/G',maintenance:d+'/T/'+v.id}))
  const remaining=gross-reserved-pools.reduce((a,p)=>a+p.gross,0)-6000 // plaza + park
  return {gross,reserved,remaining,pools}
}
export function demand(n){
  const local=n/12
  return {n,housed:Math.min(n,12000),waiting:Math.max(0,n-12000),local,
    missingPerDistrict:{beds:Math.max(0,local-1000),school:Math.max(0,Math.ceil(14*local/100)-144),
      nursery:Math.max(0,Math.ceil(3*local/100)-32),lunch:Math.max(0,local-4*venues.dining.cap)}}
}
