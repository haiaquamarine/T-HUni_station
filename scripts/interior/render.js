import {mkdir,writeFile} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
import {dir,studio} from './studio.js'
import {sample,track,fps} from '../../src/interior/film/track.js'

const preview=process.argv.includes('--preview')
const patch=process.argv.find(arg=>arg.startsWith('--shot='))?.slice(7)
const encode=process.argv.includes('--encode')
if(patch&&!track.some(c=>c.id===patch))throw Error('Unknown shot')
if([preview,Boolean(patch),encode].filter(Boolean).length>1)throw Error('Select only one mode')
const folder=dir+(preview?'/proofs':'/frames')
const count=track.at(-1).end
const cuts=track.flatMap(({end},i)=>{
  const start=track[i-1]?.end||0
  return [start,Math.floor((start+end)/2),end-1]
})
await mkdir(folder,{recursive:true})
if(!encode)await studio(async page=>{
  const begin=Date.now()
  for(const n of preview?cuts:Array.from({length:count},(_,i)=>i)){
    if(patch&&sample(n).cut.id!==patch)continue
    const data=await page.evaluate(i=>window.studio.frame(i),n)
    await writeFile(folder+'/'+String(n).padStart(4,'0')+'.jpg',Buffer.from(data,'base64'))
    if(n%48===0||preview)console.log(n,Math.round((Date.now()-begin)/1000)+'s')
  }
})
if(!preview&&!patch){
  const path=dir+'/THUni-Interior-90s.mp4'
  execFileSync('ffmpeg',['-loglevel','error','-y','-framerate',String(fps),'-i',folder+'/%04d.jpg',
    '-frames:v',String(count),'-vf','format=yuv420p,noise=alls=2:allf=t:all_seed=7',
    '-c:v','libx264','-crf','16','-preset','fast','-an','-movflags','+faststart',path])
  const metadata=JSON.parse(execFileSync('ffprobe',['-v','error','-count_frames','-show_streams','-of','json',path]))
  const [v]=metadata.streams
  if(metadata.streams.length!==1||v.avg_frame_rate!==fps+'/1'||Number(v.nb_read_frames)!==count||
    Number(v.duration)!==count/fps||v.width!==960||v.height!==540)throw Error('Video verification failed')
  await writeFile(dir+'/video.json',JSON.stringify(metadata,null,2)+'\n')
}
