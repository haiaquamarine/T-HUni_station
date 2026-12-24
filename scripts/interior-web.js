import {build} from 'vite'
import {mkdir,writeFile,readFile} from 'node:fs/promises'

async function generate(walk){
  const [bundle]=await build({configFile:false,build:{
    lib:{entry:walk?'src/interior/walk/entry.js':'src/interior/entry.js',name:'THUniInterior',formats:['iife']},
    write:false,copyPublicDir:false
  }})
  const script=bundle.output.find(o=>o.isEntry).code.replace(/<\/script/gi,'<\\/script')
  const license=walk?'<!--'+await readFile('node_modules/three/LICENSE','utf8')+'-->':''
  const kind=walk?'3D':'2D'
  const html=`<!doctype html><html lang="vi"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>T-HUni Mk.III · Atlas nội thất ${kind}</title>
<body style="margin:0;background:#081321"><div id="app"></div><script>${script}</script>${license}</body></html>`
  await writeFile('artifacts/interior/THUni-Interior-'+kind+'.html',html)
  if(process.argv.includes('--dist'))await writeFile(walk?'dist/interior-3d.html':'dist/interior.html',html)
}
await mkdir('artifacts/interior',{recursive:true})
await generate(false)
await generate(true)
