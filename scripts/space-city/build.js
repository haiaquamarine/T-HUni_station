import {build} from 'vite'
import {readFile,writeFile,mkdir} from 'node:fs/promises'

const release=process.argv.includes('--s16')
const page=release?'voyage.html':'city.html'
const [bundle]=await build({configFile:false,build:{
  lib:{entry:release?'src/city/voyage.js':'src/city/main.js',name:'THUniCity',formats:['iife']},
  write:false,copyPublicDir:false
}})
const script=bundle.output.find(o=>o.isEntry).code.replace(/<\/script/gi,'<\\/script')
const license=await readFile('node_modules/three/LICENSE','utf8')
const html=(await readFile(page,'utf8')).replace(/<script.*<\/script>/,
  ()=>'<script>'+script+'</script><!--'+license+'-->')
await mkdir('artifacts/space-city',{recursive:true})
await writeFile('artifacts/space-city/THUni-MkIV-'+(release?'S16':'S12')+'.html',html)
if(process.argv.includes('--dist'))await writeFile('dist/'+page,html)
