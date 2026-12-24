import {execFileSync} from 'node:child_process'
import {writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {track,fps} from '../../src/interior/film/track.js'
import {dir} from './studio.js'

// Check decoded pictures, not only container metadata. Compare the two ends of
// each cut and consecutive frames of the motionless two-door isolation hold.
const stats=[]
const frames=track.flatMap((cut,i)=>[track[i-1]?.end||0,cut.end-1])
frames.push(19*fps+1)
frames.sort((a,b)=>a-b)
const [w,h]=[240,135]
const pick=frames.map(f=>'eq(n\\,'+f+')').join('+')
const movie=dir+'/THUni-Interior-90s.mp4'
const bytes=execFileSync('ffmpeg',['-loglevel','error','-i',movie,
  '-vf','select='+pick+',scale='+w+':'+h+',format=gray',
  '-vsync','0','-f','rawvideo','-'],{maxBuffer:frames.length*w*h+1024})
assert.equal(bytes.length,frames.length*w*h)
const at=i=>bytes.subarray(i*w*h,(i+1)*w*h)
for(const [i,index] of frames.entries()){
  const data=at(i)
  const min=Math.min(...data),max=Math.max(...data)
  const mean=Math.round(data.reduce((a,b)=>a+b,0)/data.length)
  assert.ok(max-min>100&&mean>5&&mean<245,'Blank frame '+index)
  stats.push({index,min,max,mean})
}
const i=frames.indexOf(19*fps)
const a=at(i),b=at(i+1)
const delta=a.reduce((sum,v,j)=>sum+Math.abs(v-b[j]),0)/a.length
assert.ok(delta<3,'Isolation hold unstable')
const summary={width:w,height:h,isolationMeanAbsDelta:+delta.toFixed(4),stats}
await writeFile(dir+'/decoded.json',JSON.stringify(summary,null,2)+'\n')
console.log('Decoded cut checks',stats.length,'mean delta',delta)
