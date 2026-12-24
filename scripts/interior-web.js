import {build} from 'vite'
import {mkdir,writeFile} from 'node:fs/promises'
const [bundle]=await build({configFile:false,build:{
  lib:{entry:'src/interior/entry.js',name:'THUniInterior',formats:['iife']},
  write:false,copyPublicDir:false
}})
const script=bundle.output.find(o=>o.isEntry).code.replace(/<\/script/gi,'<\\/script')
const html=`<!doctype html><html lang="vi"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>T-HUni Mk.III · Atlas nội thất 2D</title>
<body style="margin:0;background:#081321"><div id="app"></div><script>${script}</script></body></html>`
await mkdir('artifacts/interior',{recursive:true})
await writeFile('artifacts/interior/THUni-Interior-2D.html',html)
if(process.argv.includes('--dist'))await writeFile('dist/interior.html',html)
