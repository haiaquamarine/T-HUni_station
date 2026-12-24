// The authoritative I0 table uses integer metres and unquoted, comma-free labels.
export function locations(csv) {
  const [head,...rows] = csv.trim().split(/\r?\n/)
  if (head !== 'id,zone,type,x_m,y_m,z_m,dx_m,dy_m,dz_m,pressure,label_vi') throw Error('Sai cột LOCATIONS')
  const result = new Map()
  for (const row of rows) {
    const [id,zone,type,...rest] = row.split(',')
    const [x,y,z,dx,dy,dz] = rest.slice(0,6).map(Number)
    const [pressure,name] = rest.slice(6)
    if (result.has(id) || !/^[A-Z][0-9][0-9PM]$/.test(id) || rest.length!==8 ||
        !name || !['P','V','B'].includes(pressure) || rest.slice(0,6).some(s=>!/^[-]?\d+$/.test(s)) ||
        Math.min(dx,dy,dz)<=0) throw Error('Sai địa điểm '+id)
    result.set(id,{id,zone,type,x,y,z,dx,dy,dz,pressure,name})
  }
  return result
}

export const zones = {
  NAV:'Dẫn đường',CMD:'Chỉ huy',HAB:'Dân cư',AGR:'Nông nghiệp',FRT:'Hậu cần',
  PWR:'Năng lượng',TANK:'Két chứa',DRV:'Lực đẩy',KEEL:'Sống tàu'
}
export const pad = n => String(n).padStart(2,'0')
const programs = {
  SEN:'Đầu dò|Lớp che|Căn chỉnh|Lùi robot',
  ROB:'Bến robot|Kho mô-đun|Bàn thử|Dữ liệu',
  BRG:'Tiếp nhận|Kiểm soát|Phân phối|Định vị|Điều hướng|Chỉ huy|Chiến lược|Thông tin|Trực kỹ thuật|Nghỉ ca|Y tế|Quan sát',
  OPS:'Tuyến K02|Sảnh phụ|Sao lưu A|Sao lưu B|Điều hành|Cứu trợ|Tiếp tế|Kỹ thuật',
  COM:'Nguồn A|Nguồn B|Làm mát|Dữ liệu A|Trung chuyển|Dữ liệu B|Truyền tin|Đồng bộ|Lưu trữ',
  EVA:'Khóa ngoài|Trang bị|Dụng cụ|Điều khiển|Trực ca|Liên lạc',
  RES:'Hậu cần|Đón tiếp|Nhà ở|Nhà ở|Nhà ở|Nhà ở|Học tập|Sinh hoạt|Y tế|Trú tạm',
  MED:'Tiếp nhận|Cấp cứu|Chẩn đoán|Can thiệp|Lưu bệnh A|Lưu bệnh B|Phục hồi|Kỹ thuật',
  CIV:'Giao dịch|Hội đồng|Lớp học|Thực hành|Giảng đường|Thư viện|Nghệ thuật|Thể thao|Vận động|Bảo trì',
  LAB:'Thiết bị|Đo lường|Quang học|Vật liệu|Phân tích A|Phân tích B|Đào tạo|Kỹ thuật',
  OBS:'Hội nhập|Dữ liệu|Thư viện|Màn sao|Quan sát|Đầu nối',
  FARM:'Nước và vật tư|Trồng 01|Trồng 02|Trồng 03|Trồng 04|Đèn và thu hồi ẩm',
  WAT:'Thu hồi|Xử lý|Kiểm tra|Nước sạch A|Nước sạch B|Khí|Độ ẩm|Trực',
  FOOD:'Đầu nhận|Kiểm tra|Kho|Sơ chế|Chế biến|Đóng gói|Xuất sạch|Kỹ thuật',
  IN:'Khóa hàng|Kiểm tra|Khóa người|Y tế và đăng ký|Chuyển tuyến|Kỹ thuật',
  DEP:'Ray nhập|Giá A|Giá B|Kho lạnh|Phân tuyến|Cần trục',
  FAB:'Nhập thô|Linh kiện|Gia công|Lắp ráp|Đo kiểm|Thiết bị nâng',
  RET:'Đầu vào|Cách ly|Phân loại|Tháo tách|Thu hồi|Kiểm tra xuất',
  GEN:'Nguồn|Biến đổi|Phân phối', HT:'Trao đổi|Đầu góp|Theo dõi|Dự phòng',
  TK:'Giá két|Ngăn đệm|Ray robot|Theo dõi', THR:'Cặp trên|Cặp dưới',
  RING:'Vành lực|Đo biến dạng|Dịch vụ',CTRL:'Đổi tuyến|Giám sát|Đo lường|Điều độ|Trực|Dịch vụ',
  STA:'Hàng G|Kỹ thuật|Tuyến A và B|Sảnh chuyển'
}
export function levels(b) {
  const variants={
    C04:'Khóa ngoài|Kho trang bị|Điều khiển A|Điều khiển B|Trực ca|Liên lạc K00',
    F06:'Khóa ngoài|Đổi trang bị|Kiểm kê|Dụng cụ|Điều hành sàn|Nghỉ ca',
    T30:'Ga cuối|Kiểm tra quyền|Đo lường két|Điều khiển robot|Trực|Hỗ trợ'
  }
  const titles = (variants[b.id]||programs[b.type]).split('|')
  return titles.map((title,n)=>({
    n,title,code:(b.pressure==='V'?'S':'L')+pad(n),
    y:b.type==='STA'?[-650,-590,-500,-440][n]:b.pressure==='V'?b.y:b.y-b.dy/2+n*b.dy/titles.length
  }))
}

const floorRooms = {
  'RES0':'Kho sạch|Kho trả|Dịch vụ A|Dịch vụ B|Kỹ thuật A|Kỹ thuật B',
  'RES1':'Sảnh A|Hỗ trợ|Thư tín|Họp A|Sảnh B|Chợ|Giao nhận|Họp B',
  'RES6':'Lớp 1|Lớp 2|Lớp 3|Lớp 4|Lớp 5|Lớp 6|Nhà trẻ A|Nhà trẻ B|Thư viện|Thực hành A|Thực hành B|Chờ đón',
  'RES7':'Bếp A|Ăn A|Thể thao|Đa năng A|Bếp B|Ăn B|Trả khay|Đa năng B',
  'RES8':'Khám A|Khám B|Theo dõi 1|Theo dõi 2|Theo dõi 3|Theo dõi 4|Cách ly|Tư vấn|Cáng|Trực',
  'MED1':'Tiếp nhận|Đánh giá 1|Đánh giá 2|Đánh giá 3|Đánh giá 4|Cách ly|Theo dõi 1–4|Theo dõi 5–8|Chuyển cáng|Trực',
  'MED3':'Đệm A|Can thiệp A|Thiết bị A|Đệm B|Can thiệp B|Thiết bị B',
  'STA0':'Nhập kín|Kho chờ|Xuất sạch|Đồ trả',
  'STA2':'Tuyến B|Chờ B|Tuyến A|Chờ A',
  'IN0':'Khóa hàng|Đệm kiểm|Ray G|Kho tạm',
  'IN3':'Y tế|Cách ly|Đăng ký|Hỗ trợ',
  'OPS4':'Bàn dự phòng|Nhận ca|Điều phối|Sao lưu',
  'CTRL3':'Điều độ|Bảng nguồn|Nhật ký|Liên lạc',
  'C043':'Trực robot|Bến N02|Chẩn đoán|Liên lạc',
  'T303':'Trực két|Tuyến robot|Giám sát|Cảnh báo'
}
export function plan(b,n) {
  const level=levels(b)[n]
  if (!level) throw RangeError('Tầng không tồn tại')
  const prefix=b.id+'-'+level.code
  const rooms=[], doors=[], aisles=[]
  const bay=b.pressure==='V'
  const width=bay?b.dx/levels(b).length:b.dx, height=b.dz
  const x0=b.x-b.dx/2+(bay?n*width:0), z0=b.z-b.dz/2
  function door(a,to,u,v,size,mode='P',direction='Z') {
    // The direction is the normal to the opening. Panels slide along the wall.
    const slide=direction==='Z'?'X':'Z'
    const offset=direction==='Z'?(v>=height/2?-1.5:1.5):(u>=width/2?-1.5:1.5)
    const wait=[u+(direction==='X'?offset:0),v+(direction==='Z'?offset:0)]
    doors.push({slide,wait,id:prefix+'-D'+String(doors.length+1).padStart(3,'0'),a,to,u,v,size,mode,direction})
  }
  function room(label,u,v,w,h,code='R'+pad(rooms.length+1)) {
    const id=prefix+'-'+code
    rooms.push({id,code,label,u,v,w,h,x:x0+u+w/2,z:z0+v+h/2,y:level.y})
    return id
  }
  const coreA=prefix+'-A',coreB=prefix+'-B'
  const hall=prefix+'-H'
  if (b.type==='RES' && n>=2 && n<=5) {
    for (let g=0;g<25;g++) {
      const u=12+20*(g%5), v=12+16*Math.floor(g/5), group='G'+pad(g+1)
      const common=prefix+'-'+group
      aisles.push({u,v:v+4,w:16,h:4,id:common})
      for(let r=0;r<10;r++){
        const start=u+3.2*(r%5)
        const id=room('Ô ngủ '+pad(r+1),start,v+(r<5?0:8),3.2,4,group+'-R'+pad(r+1))
        door(id,common,start+1.6,v+(r<5?4:8),1.2)
      }
      door(common,coreA,u,v+6,2.4,'P','X')
      door(common,coreB,u+16,v+6,2.4,'P','X')
    }
  } else if(b.type==='RES' && n===9){
    for(const [i,v] of [0,52].entries()){
      const side=i?'B':'A', edge=i?52:48
      const refuge=room('Trú '+side,0,v,100,48)
      door(refuge,hall,50,edge,2.4)
      for(const [j,name] of ['Kho ','Trực '].entries())
        door(room(name+side,100+j*10,v,10,48),hall,105+j*10,edge,2.4)
    }
    aisles.push({id:hall,u:0,v:48,w:120,h:4})
  } else if(b.type==='RES' && n===6){
    floorRooms.RES6.split('|').forEach((label,i)=>{
      const u=14+i%6*16, v=i<6?39:52
      const id=room(label,u,v,12,9)
      door(id,hall,u+2,i<6?48:52,2.4)
      door(id,hall,u+10,i<6?48:52,2.4)
    })
    aisles.push({id:hall,u:0,v:48,w:120,h:4})
  } else if (b.type==='IN' && n===2) {
    for(const [i,u] of [20,120].entries()){
      const side=i?'B':'A'
      const arrival=room('Đón '+side,u,110,40,26)
      const lock=room('Khóa '+side,u+15,88,10,8)
      const inside=room('Sảnh '+side,u,30,40,50)
      const transfer=room('Đổi tuyến '+side,u,4,40,26)
      door(arrival,lock,u+20,96,2.4,'B')
      door(lock,inside,u+20,88,2.4,'B')
      door(inside,transfer,u+20,30,2.4)
      door(transfer,i?coreB:coreA,u+20,4,2.4)
    }
  } else if (b.type==='BRG' && n===5) {
    const bridge=room('Chỉ huy',102,68,36,24)
    door(bridge,coreA,102,80,2.4,'P','X')
    door(bridge,coreB,138,80,2.4,'P','X')
    for (const [label,u,w] of [['Họp',84,12],['Thay ca A',102,16],['Thay ca B',122,16],['Thiết bị',144,12]])
      door(room(label,u,52,w,8),hall,u+w/2,60,2.4)
  } else {
    const labels=(floorRooms[b.id+n] || floorRooms[b.type+n] ||
      (b.type==='FARM' && n>=1 && n<=4?'Ô trồng 1|Ô trồng 2|Ô trồng 3|Ô trồng 4':
        bay?level.title+' A|'+level.title+' B|Đầu nối|Ray robot':
        level.title+' A|'+level.title+' B|Điều phối|Dịch vụ')).split('|')
    const cols=Math.ceil(labels.length/2)
    const margin=b.type==='FARM'?16:width*.06
    const step=(width-2*margin)/cols
    const h=b.type==='FARM'?60:height*.36
    const gap=b.type==='STA'?8:4
    labels.forEach((name,i)=>{
      const lower=i>=cols
      const u=margin+step*(i%cols)+2
      const v=height/2+(lower?gap/2:-gap/2)
      const id=room(name,u,lower?v:v-h,step-4,h)
      const mode=bay?'V':b.pressure==='B'&&n===0?'B':'P'
      door(id,hall,u+(step-4)/2,v,bay||b.type==='DEP'||b.type==='STA'&&n===0?4.8:2.4,mode)
    })
    aisles.push({id:hall,u:0,v:(height-gap)/2,w:width,h:gap})
  }
  if(rooms.some(r=>doors.some(d=>d.a===r.id && d.to===hall))){
    for(const [to,u] of [[coreA,0],[coreB,width]])door(hall,to,u,height/2,bay?4.8:2.4,bay?'V':'P','X')
  }
  return {prefix,level,rooms,doors,aisles,width,height,x0,z0,coreA,coreB}
}

export function resolveAddress(blocks,address) {
  const parts=address.trim().toUpperCase().split('-')
  const b=blocks.get(parts[0])
  if (!b) return null
  const level=parts.length===1 ? levels(b)[0] : levels(b).find(l=>l.code===parts[1])
  if (!level) return null
  const p=plan(b,level.n)
  const room=parts.length>2 ? p.rooms.find(r=>r.id===parts.join('-')) : null
  return parts.length>2&&!room?null:{b,p,room}
}

export function doorPath(p,from,to,blocked=new Set()) {
  const queue=[[from]]
  const seen=new Set([from])
  for(const path of queue) {
    const cur=path.at(-1)
    if(cur===to) return path
    for(const d of p.doors) {
      if(blocked.has(d.id))continue
      const next=d.a===cur?d.to:d.to===cur?d.a:null
      if(next&&!seen.has(next)){seen.add(next);queue.push([...path,next])}
    }
  }
  return null
}
