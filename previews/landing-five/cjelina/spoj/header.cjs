const {chromium}=require('/home/jj/.t3/runtime/versions/0.1.16/node_modules/playwright-core');
(async()=>{const browser=await chromium.launch({executablePath:'/home/jj/.t3/tools/chrome-headless-shell/linux64/158.0.8127.88/chrome-headless-shell',args:['--no-sandbox','--enable-unsafe-webgpu','--use-angle=vulkan','--enable-features=Vulkan','--disable-vulkan-surface','--ignore-gpu-blocklist']});
const assert=require('node:assert/strict')
for(const width of [375,1440]){
 const mobile=width===375
 const page=await browser.newPage({viewport:{width,height:mobile?812:900},hasTouch:mobile,reducedMotion:'reduce'})
 const errors=[]
 page.on('pageerror',err=>errors.push(err.message))
 await page.goto('http://127.0.0.1:8743/')
 const f=page,header=f.locator('#tourHeader'),toggle=f.locator('#menuToggle')
 const press=async el=>mobile?el.tap({timeout:4000}):el.click({timeout:4000})
 async function checkMenu(){
  const box=await header.locator('nav').boundingBox()
  const label=await header.getByText('Raspored',{exact:true}).evaluate(button=>{
   const range=document.createRange()
   range.selectNodeContents(button)
   return range.getBoundingClientRect().width
  })
  assert.ok(Math.abs(box.width-label-34)<1)
  assert.ok(Math.abs(width-box.x-box.width-Math.max(16,width*.02))<1)
 }
 await f.locator('#scrollCue').waitFor()
 assert.ok(await toggle.isVisible())
 const icon=await toggle.locator('svg').boundingBox()
 const edge=width-icon.x-icon.width+2
 assert.ok(Math.abs(edge-Math.max(16,width*.02))<1)
 assert.ok(await header.locator('.brand').isHidden())
 assert.ok(await header.locator('nav').isHidden())
 await press(toggle)
 await checkMenu()
 await press(header.getByText('Raspored',{exact:true}))
 await page.waitForURL('**/raspored/',{timeout:4000})
 assert.equal(await toggle.isVisible(),mobile)
 const brand=await header.locator('.brand').boundingBox()
 assert.ok(Math.abs(brand.x-edge)<1)
 assert.equal(brand.y+brand.height/2,icon.y+icon.height/2)
 await press(header.locator('.brand'))
 await page.waitForURL('http://127.0.0.1:8743/',{timeout:4000})
 await page.mouse.wheel(0,120)
 await f.locator('#tourHeader:not([data-home])').waitFor({timeout:4000})
 const active=()=>header.locator('nav [aria-current]').textContent({timeout:3000})
 assert.equal(await active(),'Tema')
 if(mobile){
  await press(toggle)
  await checkMenu()
  await page.screenshot({path:'/tmp/bm-menu.jpg'})
  await page.touchscreen.tap(130,405)
  assert.equal(await toggle.getAttribute('aria-expanded'),'false')
  assert.equal(await header.evaluate(()=>target),1)
  await press(toggle)
  await page.keyboard.press('Escape')
  assert.equal(await toggle.getAttribute('aria-expanded'),'false')
 }
 for(const [name,part] of [['Raspored','raspored'],['Partneri','partneri'],['Prijava','prijava'],['Tema','tema']]){
  if(mobile)await press(toggle)
  await press(header.getByText(name,{exact:true}))
  await page.waitForURL('**/'+part+'/',{timeout:3500})
  assert.equal(await active(),name)
  assert.equal(await toggle.getAttribute('aria-expanded'),'false')
 }
 await page.reload()
 await f.locator('#tourHeader:not([data-home])').waitFor({timeout:4500})
 assert.equal(await active(),'Tema')
 await press(header.locator('.brand'))
 await page.waitForURL('http://127.0.0.1:8743/',{timeout:3500})
 assert.ok(await toggle.isVisible())
 assert.ok(await header.locator('.brand').isHidden())
 assert.ok(await header.locator('nav').isHidden())
 assert.deepEqual(errors,[])
 console.log(width,'ok')
 await page.close()
}
await browser.close()})().catch(err=>{console.error(err);process.exit(1)})
