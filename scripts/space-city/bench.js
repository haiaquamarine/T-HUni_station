import {chromium} from 'playwright-core'
import {mkdir,writeFile} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'

const dir='artifacts/space-city/s16'
await mkdir(dir,{recursive:true})
const mode=process.argv[2]||'eco',pilot=mode==='pilot'
const file='artifacts/space-city/THUni-MkIV-'+(pilot?'S12':'S16')+'.html'
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,
  args:['--enable-unsafe-swiftshader','--enable-precise-memory-info','--disable-dev-shm-usage']})
const results=[]
try{
  for(let i=0;i<(pilot?1:3);i++){
    const page=await b.newPage({offline:true,viewport:{width:800,height:450}})
    await page.goto(pathToFileURL(file).href+'?quality='+mode+'#inspect')
    const result=await page.evaluate(async({pilot,mode})=>{
      const {view:v,state:s,refresh}=window.cityInspect
      const now=()=>performance.now()
      const load=now(),heap=()=>performance.memory?.usedJSHeapSize
      const wait=()=>new Promise(resolve=>requestAnimationFrame(()=>resolve()))
      function draw(){v.draw();document.querySelector('#city').getContext('webgl2').finish()}
      const peak=()=>({...v.stats(),heap:heap()})
      const t0=now()
      s.t=420;v.jump('plaza');refresh();draw();await wait()
      const plaza=now()-t0
      let last=now(),start=last
      const samples=[],first=peak()
      let station=null
      while(now()-start<30000){
        if(!station&&now()-start>15000){
          const t=now()
          v.jump('station');refresh();draw();await wait()
          station={ms:now()-t,...peak()}
        }
        v.step(0,0,.03*Math.cos(samples.length*.17),0)
        draw();await wait();samples.push(now()-last);last=now()
      }
      const seconds=(last-start)/1000
      const loops=[]
      for(const d of pilot?[]:['H1M','H5P','H6P','H2P','H4P','H3M','H2M','H1P','H5M','H3P']){
        const t=now()
        s.d=d;v.jump('plaza');refresh();draw();await wait()
        loops.push({d,ms:now()-t,...peak()})
      }
      const t=now()
      cityInspect.act('save')
      const save=now()-t,r=now()
      cityInspect.act('load');draw();await wait()
      const reload=now()-r
      return {mode,load,plaza,seconds,frames:samples.length,fps:samples.length/seconds,
        p95:samples.sort((a,b)=>a-b)[Math.ceil(samples.length*.95)-1],first,station,loops,
        save,reload,vram:null,final:peak(),state:JSON.stringify(cityInspect.state)}
    },{pilot,mode})
    assert.ok(result.seconds>=30&&result.station&&result.loops.length===(pilot?0:10))
    assert.ok(result.loops.every(q=>q.geometries<=result.first.geometries+2&&q.textures<=result.first.textures+2))
    if(i)assert.equal(result.state,results[0].state)
    results.push(result)
    await writeFile(dir+'/'+mode+'.json',JSON.stringify({browser:b.version(),results},null,2)+'\n')
    console.log(mode,i,result.fps,result.p95,result.first)
    await page.close()
  }
}finally{await b.close()}
