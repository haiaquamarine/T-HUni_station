import {initial,advance,audit,report,restoreMission,spec,cases,keys,waterTrial} from '../../src/city/mission.js'
import {scenarios} from '../../src/city/plan.js'
import {mkdir,writeFile,readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'

const dir='artifacts/space-city/s16'
await mkdir(dir+'/checkpoints',{recursive:true})
const runs=[],timing=[],snapshots=[]
for(const n of scenarios)for(const key of Object.keys(cases)){
  try{
    const state=initial(n,key)
    for(const y of [1,10,30]){
      const days=y*365-state.day,start=performance.now()
      advance(state,days)
      const elapsed=performance.now()-start
      timing.push({n,key,y,days,ms:elapsed,msPerDay:elapsed/days})
      const r=report(state)
      runs.push(r)
      await writeFile(dir+'/checkpoints/'+n+'-'+key+'-'+y+'y.json',JSON.stringify(state))
    }
    const moments=new Set([state.first?.day,state.firstService?.day,state.firstRecovery?.day])
    const later=state.zones.flatMap(z=>Object.values(z.first)).filter(t=>t>=(state.firstRecovery?.day??Infinity)*24)
    if(later.length)moments.add(Math.floor(Math.min(...later)/24)+1)
    for(const d of moments)if(d){
      const name=n+'-'+key+'-D'+d
      const before=advance(initial(n,key),d-1)
      const raw=JSON.stringify(before)
      await writeFile(dir+'/checkpoints/'+name+'-before.json',raw)
      const after=advance(restoreMission(raw),1)
      await writeFile(dir+'/checkpoints/'+name+'-after.json',JSON.stringify(after))
      snapshots.push({name,before:before.day,after:after.day})
      assert.deepEqual(advance(before,1),after)
    }
  }catch(err){
    runs.push({n,scenario:key,status:'software-error',reason:err.message})
    process.exitCode=1
  }
}
const experiments={}
for(const [name,options] of Object.entries({normal:{},farm:{loss:'farm'},maintenance:{loss:'maintenance'},
  power:{loss:'power'},water80:{rate:80},water95:{rate:95},alternate:{seed:7}})){
  experiments[name]=report(advance(initial(12000,'base',options),365))
}
const sensitivity={}
for(const key of Object.keys(cases)){
  const [d,q]=[1,4].map(steps=>advance(initial(12000,key,{steps}),150))
  const a=audit(d),b=audit(q)
  assert.deepEqual(d.events,q.events)
  sensitivity[key]={hoursDay:d.hours,hoursQuarter:q.hours,events:d.events,
    deltaQuarterMinusDay:Object.fromEntries(keys.map(k=>[k,b.total[k]-a.total[k]]))}
}
const matrix={spec,units:'mL, g, Wh, parts, h',serviceWater:[waterTrial(12000,90),waterTrial(12000,80)],
  runs,snapshots,experiments,sensitivity}
const json=JSON.stringify(matrix,null,2)+'\n'
await writeFile(dir+'/matrix.json',json)
await writeFile(dir+'/timing.json',JSON.stringify(timing,null,2)+'\n')
if(process.argv.includes('--check')){
  const expected=await readFile('docs/space-city/evidence/s16/matrix.json','utf8')
  if(expected!==json)throw Error('Kết quả khác mốc S16. Xem artifacts/space-city/s16/matrix.json')
}
const csv=['people,case,years,status,firstDay,firstAccount,hoursInterrupted,firstRecovery,minimumCrewPerDistrict,missedDeliveries,autonomy']
for(const r of runs)csv.push([r.n,r.scenario,r.day/365,r.status,r.first?.day,r.first?.key,
  r.hours,r.firstRecovery?.day,r.minStaff,r.events?.missed,'unknown'].join(','))
await writeFile(dir+'/matrix.csv',csv.join('\n')+'\n')
console.log('S16',runs.length,'runs,',snapshots.length,'before/after pairs')
