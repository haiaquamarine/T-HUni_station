import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { PNG } from 'pngjs'

const folder='artifacts/c12/'
const file=name=>readFileSync(folder+name)
const json=name=>JSON.parse(file(name+'.json'))
const output={}
for (const [name,stats] of [['pilot','pilot'],['station','full']]) {
  const glb=file(name+'.glb')
  assert.equal(glb.toString('ascii',0,4),'glTF')
  assert.equal(glb.readUInt32LE(4),2)
  assert.equal(glb.readUInt32LE(8),glb.length)
  const g=JSON.parse(glb.toString('utf8',20,20+glb.readUInt32LE(12)))
  const parts=g.nodes.filter(n=>n.mesh!==undefined).flatMap(n=>g.meshes[n.mesh].primitives)
  const triangles=parts.reduce((sum,p)=>{
    const count=g.accessors[p.attributes.POSITION].count
    for (const key of ['NORMAL','TEXCOORD_0']) assert.equal(g.accessors[p.attributes[key]].count,count)
    return sum+(p.indices===undefined?count:g.accessors[p.indices].count)/3
  },0)
  assert.equal(triangles,json(stats).triangles)
  for (const m of g.materials) assert.ok((m.emissiveFactor||[]).every(x=>x>=0 && x<=1))
  output[name]={triangles,primitives:parts.length,materials:g.materials.length,
    withUV:parts.filter(p=>'TEXCOORD_0' in p.attributes).length,
    normal:g.materials.filter(m=>m.normalTexture).length,
    emissive:g.materials.filter(m=>m.emissiveFactor).length,
    occlusion:g.materials.filter(m=>m.occlusionTexture).length}
}
assert.equal(json('verified').frames,5520)
assert.equal(json('scale').cubeMetres.length,3)
const exr=file('THUni-4K.exr')
assert.equal(exr.readUInt32LE(),20000630)
const channels=[]
let offset=8
function field() {
  const end=exr.indexOf(0,offset)
  assert.ok(end>=offset)
  const value=exr.toString('ascii',offset,end)
  offset=end+1
  return value
}
while(exr[offset]) {
  const name=field()
  field()
  const length=exr.readUInt32LE(offset)
  offset+=4
  const end=offset+length
  assert.ok(end<exr.length)
  if (name==='channels') while(exr[offset]) {
    channels.push(field())
    offset+=16
  }
  if (name==='dataWindow') {
    output.exrSize=[exr.readInt32LE(offset+8)-exr.readInt32LE(offset)+1,
      exr.readInt32LE(offset+12)-exr.readInt32LE(offset+4)+1]
  }
  offset=end
}
output.channels=channels
for(const pass of ['Combined','Normal','Depth','Emit','GlossCol','DiffCol'])
  assert.ok(channels.some(s=>s.includes('.'+pass+'.')))
assert.deepEqual(output.exrSize,[3840,2160])
const hero=file('THUni-4K.png')
assert.deepEqual([hero.readUInt32BE(16),hero.readUInt32BE(20),hero[24]],[3840,2160,16])
const a=PNG.sync.read(file('material-2.png'))
const b=PNG.sync.read(file('material-8.png'))
assert.ok(a.width===b.width && a.height===b.height)
let sum=0
for (let i=0;i<a.data.length;i+=4) for(let c=0;c<3;c++) sum+=Math.abs(a.data[i+c]-b.data[i+c])
output.sampleComparisonMae=sum/(a.width*a.height*3)
output.fixedCameraNoise={}
for (const samples of [2,8]) {
  const [left,right]=[0,1].map(n=>PNG.sync.read(file('noise/'+samples+'-'+n+'.png')))
  let squared=0,channels=0
  // Fixed central crop of the ship. Avoid letting the black corners dominate.
  for (let y=120;y<240;y++) for (let x=200;x<440;x++) {
    const k=4*(y*left.width+x)
    for (let c=0;c<3;c++) {
      squared+=(left.data[k+c]-right.data[k+c])**2
      channels++
    }
  }
  output.fixedCameraNoise[samples]=Math.sqrt(squared/channels)
}
const timings=json('clip-timings')
const movie=folder+'THUni-Orbit.mp4'
const {streams:[video]}=JSON.parse(execFileSync(process.env.FFPROBE||'ffprobe',[
  '-loglevel','error','-show_entries','stream=codec_name,width,height,r_frame_rate,nb_frames,duration','-of','json',movie]))
assert.equal(video.r_frame_rate,'24/1')
assert.equal(video.codec_name,'h264')
assert.equal(Number(video.nb_frames),timings.length)
execFileSync(process.env.FFMPEG||'ffmpeg',['-v','error','-xerror','-i',movie,'-f','null','-'])
let previous
const frameDifferences=[]
for (const [i,{name,index}] of timings.entries()) {
  assert.equal(index,timings[0].index+i)
  const {width,height,data}=PNG.sync.read(file(name+'.png'))
  assert.deepEqual([width,height],[video.width,video.height])
  if (previous) {
    let total=0
    for(let k=0;k<data.length;k+=4) total+=Math.abs(data[k+1]-previous[k+1])
    frameDifferences.push(total/(width*height))
  }
  previous=data
}
output.clip={...video,first:timings[0].index,last:timings.at(-1).index,
  minGreenChange:Math.min(...frameDifferences),maxGreenChange:Math.max(...frameDifferences)}
assert.ok(output.clip.minGreenChange>0)
console.log(output)
writeFileSync(folder+'media.json',JSON.stringify(output,null,2)+'\n')
