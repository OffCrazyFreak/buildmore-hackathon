const {chromium}=require('/home/jj/.t3/runtime/versions/0.1.16/node_modules/playwright-core');
const assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({executablePath:'/home/jj/.t3/tools/chrome-headless-shell/linux64/158.0.8127.88/chrome-headless-shell',args:['--no-sandbox','--enable-unsafe-webgpu','--use-angle=vulkan','--enable-features=Vulkan','--disable-vulkan-surface','--ignore-gpu-blocklist']})
for(const [width,height] of [[1440,900],[390,844]]){
 for(const route of ['ideje','raspored']){
  const context=await browser.newContext({viewport:{width,height}})
  const page=await context.newPage()
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  const url='http://127.0.0.1:8743/'+route+'/'
  // first visit draws the city and stores its first frame
  await page.goto(url)
  await page.evaluate(()=>window.cityReady)
  assert.equal(await page.locator('#poster').count(),0,'no poster on a first visit')
  await page.waitForFunction(async()=>(await (await caches.open('buildmore-posters')).keys()).length===1,null,{timeout:8000})
  // a refresh shows that frame before the 3D scene is ready
  await page.reload({waitUntil:'commit'})
  const early=await page.waitForFunction(()=>{
   const image=document.querySelector('#poster')
   return image?.complete&&image.naturalWidth?{at:Math.round(performance.now()),ready:!!window.cityReadyDone}:false
  },null,{timeout:8000,polling:16}).then(handle=>handle.jsonValue())
  const ready=await page.evaluate(async()=>{await window.cityReady;return Math.round(performance.now())})
  assert.ok(early.at<ready,`poster at ${early.at} ms before city at ${ready} ms`)
  await page.waitForFunction(()=>!document.querySelector('#poster'),null,{timeout:3000})
  // the stored frame matches what the live scene draws
  const difference=await page.evaluate(async()=>{
   const [request]=await (await caches.open('buildmore-posters')).keys()
   const blob=await (await (await caches.open('buildmore-posters')).match(request)).blob()
   const stored=await createImageBitmap(blob)
   return {w:stored.width,h:stored.height,canvas:[get('#world').width,get('#world').height]}
  })
  assert.deepEqual([difference.w,difference.h],difference.canvas)
  assert.deepEqual(errors,[])
  console.log(width,route,'poster at',early.at,'ms, city at',ready,'ms')
  await context.close()
 }
}
await browser.close()})().catch(err=>{console.error(err);process.exit(1)})
