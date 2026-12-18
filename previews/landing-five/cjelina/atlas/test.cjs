const {chromium}=require('/home/jj/.t3/runtime/versions/0.1.16/node_modules/playwright-core');
(async()=>{const browser=await chromium.launch({executablePath:'/home/jj/.t3/tools/chrome-headless-shell/linux64/158.0.8127.88/chrome-headless-shell',args:['--no-sandbox']});
const assert=require('node:assert/strict')
const url='http://127.0.0.1:8743/'
for(const width of [375,1440]){
 const mobile=width===375
 const p=await browser.newPage({viewport:{width,height:mobile?812:900},hasTouch:mobile})
 const errors=[]
 p.setDefaultTimeout(4500)
 p.on('pageerror',e=>errors.push(e.message))
 p.on('request',r=>{if(r.method()!=='GET'||!r.url().startsWith(url))errors.push(r.url().slice(0,40))})
 const hit=async l=>mobile?l.tap():l.click()
 await p.goto(url)
 assert.equal(await p.locator('.tile').count(),11)
 await hit(p.locator('.tile').first())
 const f=p.frameLocator('article iframe')
 await f.locator('.city').first().waitFor({state:'attached'})
 const count=()=>f.locator('.quote:visible').count()
 assert.equal(await count(),mobile?6:3)
 if(mobile){
  assert.equal(await f.locator('.city:disabled').count(),24)
  await p.touchscreen.tap(137,535)
  assert.equal(await count(),6)
 }else{
  for(const city of await f.locator('.city').all()){
   await city.hover()
   assert(await city.evaluate(e=>!e.nextElementSibling.hidden),await city.getAttribute('data-name'))
  }
  for(const name of ['Rijeka','Osijek']) await f.locator('[data-name="'+name+'"]').click()
  await f.locator('[data-name=Zagreb]').hover()
  assert.equal(await count(),3)
  const price=f.locator('[data-name=Zagreb]+span b')
  const before=await price.innerText()
  await p.waitForTimeout(4400)
  assert.notEqual(await price.innerText(),before)
  assert.equal(await count(),3)
 }
 await p.selectOption('.jump','schedule')
 assert.equal(await f.locator('.agenda dl:visible').count(),3)
 assert.equal(await f.locator('.agenda dt:visible').count(),6)
 await p.selectOption('.jump','theme')
 const slider=f.locator('input[type=range]')
 await slider.focus()
 await slider.press('Home')
 assert.match(await f.locator('#unit').innerText(),/2,40/)
 await slider.press('End')
 assert.match(await f.locator('#unit').innerText(),/1,20/)
 assert.deepEqual(errors,[])
 console.log(width,'OK')
 await p.close()
}
await browser.close()})().catch(err=>{console.error(err);process.exit(1)})
