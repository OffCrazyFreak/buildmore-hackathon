const {chromium}=require('/home/jj/.t3/runtime/versions/0.1.16/node_modules/playwright-core');
(async()=>{const browser=await chromium.launch({executablePath:'/home/jj/.t3/tools/chrome-headless-shell/linux64/158.0.8127.88/chrome-headless-shell',args:['--no-sandbox','--enable-unsafe-webgpu','--use-angle=vulkan','--enable-features=Vulkan','--disable-vulkan-surface','--ignore-gpu-blocklist']});
const assert=require('node:assert/strict')
for(const width of [375,1440,768,320]){
 const page=await browser.newPage({viewport:{width,height:width===320?640:900},hasTouch:width<600})
 const errors=[]
 page.on('pageerror',err=>errors.push(err.message))
 await page.goto('http://127.0.0.1:8743/#spoj/apply')
 const f=page.frameLocator('iframe'),wall=f.locator('#videoWall')
 await f.locator('#room:not([inert])').waitFor({timeout:8000})
 await wall.evaluate(()=>window.cityReady)
 await page.waitForTimeout(600)
 const brand=f.locator('#wallBrand h2')
 await brand.hover()
 await page.waitForTimeout(140)
 assert.ok(await brand.evaluate(el=>Array.from(el.querySelectorAll('.letter')).some(l=>l.style.transform.includes('translate'))))
 await page.mouse.move(0,0)
 await f.locator('input[name=ime]').fill('Test')
 await f.locator('input[name=email]').fill('test@example.invalid')
 await f.locator('input[name=faks]').fill('Test')
 const next=f.locator('.controls .cta')
 await next.click()
 await f.locator('select').selectOption('2')
 await f.locator('input[name=tim]').fill('Test')
 await next.click()
 await f.locator('textarea').fill('Test')
 await f.locator('#back').click()
 assert.equal(await f.locator('#step').innerText(),'02 / 03')
 for(const i of [1,2,0]){
  await f.locator('#videoWall nav button').nth(i).click()
  if(i===2)await f.locator('article:visible summary').first().click()
  const overflow=await wall.evaluate(el=>[el,el.querySelector('.screen')].map(e=>e.scrollWidth-e.clientWidth))
  assert.deepEqual(overflow,[0,0]); console.log(width,i,overflow)
 }
 assert.deepEqual(errors,[])
 await page.close()
}
await browser.close()})().catch(err=>{console.error(err);process.exit(1)})
