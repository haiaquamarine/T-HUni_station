import {createServer} from 'vite'
import {chromium} from 'playwright-core'
import {mkdir} from 'node:fs/promises'

export const dir='artifacts/interior/i11'
export async function studio(run,width=960){
  await mkdir(dir,{recursive:true})
  const server=await createServer({server:{host:'127.0.0.1',port:5193,hmr:false,watch:null}})
  let browser
  try{
    await server.listen()
    browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,
      args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
    const page=await browser.newPage({viewport:{width,height:width*9/16}})
    page.on('pageerror',e=>console.error(e.message))
    await page.goto(server.resolvedUrls.local[0]+'src/interior/atlas.css')
    await page.evaluate(async w=>{
      const {studio}=await import('/src/interior/film/studio.js')
      window.studio=await studio(w)
    },width)
    await run(page)
  }finally{await browser?.close();await server.close()}
}
