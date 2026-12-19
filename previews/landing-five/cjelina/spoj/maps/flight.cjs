const {chromium}=require('/home/jj/.t3/runtime/versions/0.1.16/node_modules/playwright-core');
(async()=>{const browser=await chromium.launch({executablePath:'/home/jj/.t3/tools/chrome-headless-shell/linux64/158.0.8127.88/chrome-headless-shell',args:['--no-sandbox','--enable-unsafe-webgpu','--use-angle=vulkan','--enable-features=Vulkan','--disable-vulkan-surface','--ignore-gpu-blocklist']});
const assert=require('node:assert/strict')
const page=await browser.newPage({viewport:{width:1280,height:800}})
const errors=[]
page.on('pageerror',err=>errors.push(err.message))
await page.goto('http://127.0.0.1:8743/?karta=iskre#spoj/home')
await page.evaluate(()=>window.cityReady)
for(const key of ['iskre','reljef','lanci']){
 await page.evaluate(()=>go(1))
 await page.waitForFunction(()=>pos===1&&!locked)
 await page.locator('[data-style="'+key+'"]').click({timeout:5000})
 await page.waitForTimeout(300)
 const frames=await page.evaluate(async()=>{
  const start=performance.now()
  let n=0
  while(performance.now()-start<600){await new Promise(requestAnimationFrame);n++}
  return n
 })
 await page.evaluate(()=>go(2))
 await page.waitForFunction(()=>pos===2&&!locked)
 assert.equal(await page.locator('#mapPicker').isVisible(),false)
 await page.evaluate(()=>go(1))
 await page.waitForFunction(()=>pos===1&&!locked)
 assert.equal(await page.evaluate(()=>mapStyle),key)
 await page.evaluate(()=>go(0))
 await page.waitForFunction(()=>pos===0&&!locked)
 console.log(key,frames)
}
assert.deepEqual(errors,[])
await browser.close()})().catch(err=>{console.error(err);process.exit(1)})
