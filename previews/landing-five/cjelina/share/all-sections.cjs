const {chromium}=require('/home/jj/.t3/runtime/versions/0.1.16/node_modules/playwright-core');
(async()=>{const browser=await chromium.launch({executablePath:'/home/jj/.t3/tools/chrome-headless-shell/linux64/158.0.8127.88/chrome-headless-shell',args:['--no-sandbox','--enable-unsafe-webgpu','--use-angle=vulkan','--enable-features=Vulkan','--disable-vulkan-surface','--ignore-gpu-blocklist']});
const assert=require('node:assert/strict')
const url='http://127.0.0.1:8743/'
const page=await browser.newPage({viewport:{width:1860,height:912},reducedMotion:'reduce'})
const errors=[]
page.on('pageerror',err=>errors.push(err.message))
page.on('response',response=>{if(response.status()>=400)errors.push(response.url())})
const destinations=['','tema','ideje','raspored','prijava','partneri','pitanja','iskre','reljef','lanci']
for(const [i,name] of destinations.entries()){
 const address=url+(name?name+'/':'')
 const response=await page.goto(address)
 assert.equal(response.status(),200)
 const index=i<7?i:1
 assert.equal(await page.evaluate(()=>target),index)
 assert.equal(page.url(),address)
 await page.reload()
 assert.equal(page.url(),address)
 assert.equal(await page.evaluate(()=>target),index)
 assert.equal(await page.locator('iframe,#overview,#mapPicker,.jump').count(),0)
 if(index===1)assert.equal(await page.locator('#prices h1').textContent(),'Otvoreno tržište')
 if(i>=7)assert.equal(await page.evaluate(()=>mapStyle),name)
 console.log(address,'ok')
}
await page.goto(url+'#spoj/schedule/mobile')
await page.waitForURL(url+'raspored/')
await page.reload()
assert.equal(await page.evaluate(()=>target),3)
assert.deepEqual(errors,[])
await browser.close()})().catch(err=>{console.error(err);process.exit(1)})
