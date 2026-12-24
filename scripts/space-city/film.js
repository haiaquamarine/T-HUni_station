import {build} from 'vite'
import {chromium} from 'playwright-core'
import {writeFile,mkdir,readFile,access} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
import {shots,length,frames,fps} from '../../src/city/film.js'
import assert from 'node:assert/strict'

const dir='artifacts/space-city/s16',preview=process.argv.includes('--preview')
const folder=dir+'/frames'
await mkdir(folder,{recursive:true})
const frame=n=>folder+'/'+String(n).padStart(4,'0')+'.jpg'
const cuts=shots.flatMap((_,i)=>[0,Math.floor(length/2),length-1].map(j=>i*length+j))
if(!process.argv.includes('--encode')){
  const [bundle]=await build({configFile:false,build:{lib:{entry:'src/city/film.js',
    name:'Reel',formats:['iife']},write:false,copyPublicDir:false}})
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,
    args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
  try{
    const p=await browser.newPage({offline:true})
    await p.setContent('<canvas id="image" width="960" height="540"></canvas>')
    await p.addScriptTag({content:bundle.output.find(o=>o.isEntry).code})
    await p.evaluate(()=>{window.film=Reel.cinema(document.getElementById('image'))})
    const log=[]
    for(const n of preview?cuts:Array.from({length:frames},(_,i)=>i)){
      const {info,data}=await p.evaluate(n=>{
        const info=film.paint(n)
        return {info,data:document.getElementById('image').toDataURL('image/jpeg',.94).split(',')[1]}
      },n)
      await writeFile(frame(n),Buffer.from(data,'base64'))
      if(cuts.includes(n))log.push(info)
      if(n%24===0||preview)console.log(n,new Date().toISOString())
    }
    await writeFile(dir+'/shots.json',JSON.stringify({shots,fps,length,log},null,2)+'\n')
  }finally{await browser.close()}
}
if(!preview){
  const path=dir+'/THUni-MkIV-S16.mp4'
  const ff=args=>execFileSync('ffmpeg',['-v','error','-y',...args],{maxBuffer:16e6})
  ff(['-framerate',String(fps),'-i',folder+'/%04d.jpg','-frames:v',String(frames),'-vf','format=yuv420p',
    '-c:v','libx264','-crf','16','-preset','fast','-an','-movflags','+faststart',path])
  const meta=JSON.parse(execFileSync('ffprobe',['-v','error','-count_frames','-show_streams','-of','json',path]))
  const [v]=meta.streams
  assert.equal(meta.streams.length,1)
  assert.equal(v.avg_frame_rate,fps+'/1')
  assert.equal(+v.nb_read_frames,frames)
  assert.equal(+v.duration,frames/fps)
  assert.ok(v.width===960&&v.height===540)
  const decode=ff(['-i',path,'-vf',"select='"+cuts.map(n=>'eq(n,'+n+')').join('+')+"',scale=160:90,format=gray",
    '-fps_mode','passthrough','-f','rawvideo','-'])
  assert.equal(decode.length,cuts.length*14400)
  const samples=cuts.map((n,i)=>{
    const expected=ff(['-i',frame(n),'-vf','scale=160:90,format=gray','-f','rawvideo','-'])
    const actual=decode.subarray(i*14400,(i+1)*14400)
    const mae=expected.reduce((a,x,j)=>a+Math.abs(x-actual[j]),0)/14400
    assert.ok(mae<6)
    return {n,mae}
  })
  await writeFile(dir+'/decode.json',JSON.stringify({frames,fps,seconds:+v.duration,width:v.width,height:v.height,
    codec:v.codec_name,samples},null,2)+'\n')
  console.log('Verified',frames,'frames')
}
