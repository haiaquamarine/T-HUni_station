import {build} from 'vite'
import {readFile,writeFile,mkdir} from 'node:fs/promises'

const [bundle]=await build({configFile:false,build:{
  lib:{entry:'src/city/main.js',name:'THUniCity',formats:['iife']},
  write:false,copyPublicDir:false
}})
const script=bundle.output.find(o=>o.isEntry).code.replace(/<\/script/gi,'<\\/script')
const license=await readFile('node_modules/three/LICENSE','utf8')
const html=(await readFile('city.html','utf8')).replace(/<script.*<\/script>/,
  ()=>'<script>'+script+'</script><!--'+license+'-->')
await mkdir('artifacts/space-city',{recursive:true})
await writeFile('artifacts/space-city/THUni-MkIV-S12.html',html)
if(process.argv.includes('--dist'))await writeFile('dist/city.html',html)
