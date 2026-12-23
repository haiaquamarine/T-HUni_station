import { build } from 'vite'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import assert from 'node:assert/strict'

const urls = {}
for (const name of ['LeePerrySmith.glb','LeePerrySmith-color.jpg','LeePerrySmith-normal.jpg']) {
  const bytes = await readFile('public/assets/'+name)
  urls[name] = 'data:'+(name.endsWith('glb')?'model/gltf-binary':'image/jpeg')+';base64,'+bytes.toString('base64')
}
const bundle = await build({
  plugins:[{
    name:'offline-head-assets',
    enforce:'pre',
    load(id) {
      if (id.replaceAll('\\','/')===resolve('src/core/assets.js').replaceAll('\\','/'))
        return 'const data='+JSON.stringify(urls)+';export const assetURL=name=>data[name]'
    },
  }],
  build:{write:false,copyPublicDir:false,modulePreload:false,rollupOptions:{output:{inlineDynamicImports:true}}},
})
const {output}=bundle
const css=output.find(o=>o.fileName.endsWith('.css')).source
const js=output.find(o=>o.isEntry).code
assert.ok(Object.values(urls).every(uri=>js.includes(uri)))
const licenses=await Promise.all(['node_modules/three/LICENSE','public/assets/LeePerrySmith-LICENSE.txt']
  .map(path=>readFile(path,'utf8')))
const html=output.find(o=>o.fileName==='index.html').source
  .replace(/<script[^>]*src="[^"]+"[^>]*><\/script>/,()=>'<script type="module">'+js.replace(/<\/script/gi,'<\\/script')+'</script>')
  .replace(/<link[^>]*rel="stylesheet"[^>]*>/,()=>'<style>'+css+'</style>')
  .replace('</body>',()=>'<!--\n'+licenses.join('\n')+'\nhttps://creativecommons.org/licenses/by/3.0/\nHead fitted to suit and rescaled.\n-->\n</body>')
assert.ok(!/<script[^>]+src=|<link[^>]+stylesheet/.test(html))
await mkdir('artifacts/c12',{recursive:true})
await writeFile('artifacts/c12/THUni-Offline.html',html)
