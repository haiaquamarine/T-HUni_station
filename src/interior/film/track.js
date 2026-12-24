// Editorial cuts, not new walking links. Times are exclusive end points.
export const fps=24
export const track=[
  [12,'07','Sân 07   /   Cửa chính kín',43,[65,27,65],[43,13,31],[0,10,-5],[-2,9,-15]],
  [15,'F01-L02-R01','F01   /   Nhánh hành khách',58,[.38,1.62,7.2],[0,1.62,5.7],[0,2.65,0],[0,2.35,0]],
  [19,'F01-L02-R01','Khóa A   /   Đón khách',60,[0,1.62,5.7],[0,1.62,-4],[0,2.35,0],[0,2.48,-8],2],
  [21,'F01-L02-R01','Cách ly   /   Hai cửa kín',60,[0,1.62,-4],[0,1.62,-4],[0,2.48,-8],[0,2.48,-8],3],
  [25,'F01-L02-R01','F01   /   Ra sảnh K10',60,[0,1.62,-4],[0,1.62,-13],[0,2.48,-8],[0,2.54,-22],4],
  [30,'K10-L02','K10   /   Sân ga hành khách',50,[3.1,1.62,11.9],[.4,1.62,9],[0,2.48,3],[0,3.05,3]],
  [34,'route','K10   /   Về mũi tàu'],
  [38,'K04-L02','K04   /   Đổi trục nâng',54,[-2.8,1.62,10.8],[0,1.62,8],[0,2.45,3],[0,3.08,3]],
  [46,'H3P-L03-G13-R04','H3P   /   Tầng 03    •    Cụm G13',64,[-3,1.55,.4],[3.2,1.55,.45],[5.8,1.65,0],[3.2,1.96,-2]],
  [51,'H3P-L03-G13-R04','R04   /   Khoang nghỉ',65,[3.2,1.55,.45],[3.2,1.55,-2.95],[3.2,1.96,-2],[3.14,1.52,-5]],
  [55,'H3P-L03-G13-R04','R04   /   Túi ngủ và đai giữ',65,[3.2,1.55,-2.95],[3.56,1.55,-3.56],[3.14,1.52,-5],[2.12,1.44,-4]],
  [68,'A1P-L01','K06   /   A1P    •    Vách quan sát',53,[-.5,1.62,9.5],[1.47,1.72,2.89],[1.98,1.83,1.3],[3.2,1.97,1.28]],
  [75,'C01-L05-R01','C01   /   Kíp 01    •    Bàn bản đồ',52,[-2.9,1.87,8.1],[0,2.2,5.44],[0,1.66,0],[0,1.45,1.5],0,28799],
  [82,'C01-L05-R01','C01   /   Kíp 02    •    Màn cảm biến',52,[0,2.2,5.44],[2.43,2,4.13],[0,1.45,1.5],[0,2.64,-11],0,28800],
  [85,'plan','T-HUni   /   Trục dọc'],
  [90,'overview','T-HUni   /   Mk.II']
].map(([end,id,label,fov,from,until,aim,target,lock=0,seconds=0])=>
  ({end:end*fps,id,label,fov,from,until,aim,target,lock,seconds}))

export function sample(frame){
  if(!Number.isInteger(frame)||frame<0||frame>=track.at(-1).end)throw RangeError('frame')
  const i=track.findIndex(c=>frame<c.end)
  const cut=track[i],start=track[i-1]?.end||0
  const x=(frame-start)/(cut.end-start-1)
  const u=x*x*(3-2*x)
  const blend=(a,b)=>a?.map((v,j)=>v+(b[j]-v)*u)
  return {cut,u,eye:blend(cut.from,cut.until),aim:blend(cut.aim,cut.target)}
}
