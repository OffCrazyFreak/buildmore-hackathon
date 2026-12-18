const {chromium}=require('/home/jj/.t3/runtime/versions/0.1.16/node_modules/playwright-core');
(async()=>{const browser=await chromium.launch({executablePath:'/home/jj/.t3/tools/chrome-headless-shell/linux64/158.0.8127.88/chrome-headless-shell',args:['--no-sandbox']});
const assert=require('node:assert/strict')
await Promise.all([375,1440].map(async width=>{
 const phone=width===375
 const p=await browser.newPage({viewport:{width,height:phone?812:900},hasTouch:phone})
 const errors=[]
 p.setDefaultTimeout(6000)
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto('http://127.0.0.1:8743/#zvijezde/home')
 const f=p.frameLocator('article iframe')
 const region=f.locator('.city-prices.ready')
 await region.waitFor()
 const cards=f.locator('.quote:visible')
 const pin=name=>f.locator('[data-name="'+name+'"]')
 assert.equal(await f.locator('.city').count(),24)
 if(phone){
  assert.equal(await cards.count(),6)
  assert.equal(await f.locator('.city:disabled').count(),24)
  const box=await pin('Zagreb').boundingBox()
  await p.touchscreen.tap(box.x+6,box.y+6)
  assert.equal(await f.locator('.city[aria-pressed=true]').count(),0)
 }else{
  for(const city of await f.locator('.city').all()){
   await city.hover()
   assert(await city.evaluate(e=>!e.nextElementSibling.hidden),await city.getAttribute('data-name'))
  }
  for(const name of ['Rijeka','Osijek'])await pin(name).click()
  await pin('Zagreb').hover()
  assert.equal(await cards.count(),3)
  assert.equal(await f.locator('.city[aria-pressed=true]').count(),2)
 }
 const product=f.locator('.product')
 const first=await product.innerText()
 const price=f.locator('[data-name=Zagreb]+span b')
 const before=await price.innerText()
 await p.waitForTimeout(4350)
 assert.notEqual(await product.innerText(),first)
 assert.notEqual(await price.innerText(),before)
 assert.equal(await cards.count(),phone?6:3)
 await p.selectOption('.jump','schedule')
 await region.waitFor({state:'hidden'})
 assert.equal(await f.locator('#raspored dl:visible').count(),3)
 await p.selectOption('.jump','home')
 await region.waitFor()
 if(!phone){
  await pin('Osijek').click()
  assert.equal(await f.locator('.city[aria-pressed=true]').count(),1)
 }
 assert(await region.evaluate(e=>e.ownerDocument.documentElement.scrollWidth<=e.ownerDocument.defaultView.innerWidth))
 assert.deepEqual(errors,[])
 console.log(width,'OK',first,await product.innerText())
 await p.close()
}))
await browser.close()})().catch(err=>{console.error(err);process.exit(1)})
