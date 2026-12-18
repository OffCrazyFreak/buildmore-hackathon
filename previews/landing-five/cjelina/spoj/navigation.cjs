const {chromium}=require('/home/jj/.t3/runtime/versions/0.1.16/node_modules/playwright-core');
(async()=>{const browser=await chromium.launch({executablePath:'/home/jj/.t3/tools/chrome-headless-shell/linux64/158.0.8127.88/chrome-headless-shell',args:['--no-sandbox','--enable-unsafe-webgpu','--use-angle=vulkan','--enable-features=Vulkan','--disable-vulkan-surface','--ignore-gpu-blocklist']});
const assert=require('node:assert/strict')
for(const width of [375,1440]){
 const page=await browser.newPage({viewport:{width,height:width===375?812:900},hasTouch:width===375,reducedMotion:'reduce'})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto('http://127.0.0.1:8743/#spoj/home')
 const f=page.frameLocator('iframe'),main=f.locator('main')
 await main.waitFor()
 await main.evaluate(()=>window.cityReady)
 const tap=async(x,y)=>width===375?page.touchscreen.tap(x,y):page.mouse.click(x,y)
 for(const [i,id] of ['prices','ideas','plan','room'].entries()){
  if(i===1){
   await page.mouse.move(22,210)
   await page.mouse.down()
   await page.mouse.move(160,210)
   await page.mouse.up()
   assert.equal(await main.evaluate(()=>target),1)
  }
  await tap(35,140)
  await f.locator('#'+id+':not([inert])').waitFor({timeout:4000})
  assert.equal(await main.evaluate(()=>target),i+1)
  await page.waitForTimeout(300)
  await page.screenshot({path:'/tmp/active-'+width+'-'+id+'.jpg'})
 }
 await f.locator('input[name=ime]').click()
 assert.equal(await main.evaluate(()=>target),4)
 await f.locator('#videoWall nav button').nth(1).click()
 assert.equal(await main.evaluate(()=>target),5)
 assert.deepEqual(errors,[])
 console.log(width,'ok')
 await page.close()
}
const page=await browser.newPage({viewport:{width:1280,height:800},reducedMotion:'no-preference'})
await page.goto('http://127.0.0.1:8743/spoj/')
const cue=page.locator('#scrollCue')
await cue.waitFor()
await page.waitForTimeout(4100)
assert.equal(await cue.evaluate(el=>el.getAnimations()[0]?.playState),'running')
const box=await cue.boundingBox()
await page.mouse.click(box.x+box.width/2,box.y+box.height/2)
await page.waitForFunction(()=>target===1&&pos>0)
await page.mouse.wheel(0,-120)
await page.waitForFunction(()=>target===0&&!locked)
assert.equal(await cue.evaluate(el=>el.getAnimations()[0]?.playState),'running')
console.log('Cue and reverse scroll ok')
await browser.close()})().catch(err=>{console.error(err);process.exit(1)})
