const {chromium}=require('/home/jj/.t3/runtime/versions/0.1.16/node_modules/playwright-core');
(async()=>{const browser=await chromium.launch({executablePath:'/home/jj/.t3/tools/chrome-headless-shell/linux64/158.0.8127.88/chrome-headless-shell',args:['--no-sandbox','--enable-unsafe-webgpu','--use-angle=vulkan','--enable-features=Vulkan','--disable-vulkan-surface','--ignore-gpu-blocklist']});
const assert=require('node:assert/strict')
for(const width of [1440,375]){
 const page=await browser.newPage({viewport:{width,height:width===375?812:900},hasTouch:width===375,reducedMotion:'reduce'})
 const errors=[]
 page.on('pageerror',err=>{errors.push(err.message);console.log(err.message)})
 await page.goto('http://127.0.0.1:8743/?karta=iskre#spoj/about')
 await page.waitForTimeout(600)
 for(const key of ['iskre','reljef','lanci']){
  const b=page.locator('[data-style="'+key+'"]')
  if(width===375)await b.tap({timeout:8000});else await b.click({timeout:8000})
  await page.waitForTimeout(180)
  await page.screenshot({path:'/tmp/'+key+width+'.jpg',quality:94})
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width)
 }
 await page.click('[data-chain=konzum]',{timeout:8000})
 console.log(width,await page.locator('.market-count').innerText())
 assert.deepEqual(errors,[])
 await page.close()
}
await browser.close()})().catch(err=>{console.error(err);process.exit(1)})
