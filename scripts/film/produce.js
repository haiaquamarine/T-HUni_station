// Run from the project root after npm run film:export. Use a clean copy of
// the scene for validation to detect missing external references.
import { execFileSync } from 'node:child_process'
import { copyFileSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { resolve,join } from 'node:path'

const dir = resolve('artifacts/c12')
const blend = resolve(dir,'THUni-MkII.blend')
const threads = process.env.THREADS || '0'
const blender = (script,args,project) => execFileSync(process.env.BLENDER||'blender',[
  '--factory-startup','-b',...(project?[project]:[]),'-t',threads,'--python-exit-code','1',
  '-P','scripts/film/'+script+'.py','--',dir,...args,
],{stdio:'inherit'})
const jobs = process.argv.slice(2)
mkdirSync(dir,{recursive:true})
for (const job of jobs.length ? jobs : ['assemble','check','proof','noise','hero','clip','encode','verify']) {
  if (job==='assemble') blender(job,[])
  else if (job==='check') {
    const clean=mkdtempSync(join(tmpdir(),'thuni-'))
    try {
      const temp=join(clean,'clean.blend')
      copyFileSync(blend,temp)
      blender(job,[],temp)
    } finally {
      rmSync(clean,{recursive:true,force:true})
    }
  } else if (['proof','noise','hero','clip'].includes(job)) blender('render',[job],blend)
  else if (job==='encode') {
    execFileSync(process.env.FFMPEG||'ffmpeg',[
      '-hide_banner','-loglevel','error','-y','-framerate','24','-start_number',process.env.FIRST_FRAME||'5040',
      '-i',resolve(dir,'frames/THU_%05d.png'),'-frames:v',process.env.FRAME_COUNT||'72',
      '-vf','hqdn3d=1.8:1.3:2.7:2,format=yuv420p','-c:v','libx264','-crf','16',
      '-movflags','+faststart',resolve(dir,'THUni-Orbit.mp4'),
    ],{stdio:'inherit'})
  } else if (job==='verify') await import('./verify.js')
  else throw new Error('Unknown render step '+job)
}
