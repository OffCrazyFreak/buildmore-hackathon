const {chromium}=require('/home/jj/.t3/runtime/versions/0.1.16/node_modules/playwright-core');
const assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({executablePath:'/home/jj/.t3/tools/chrome-headless-shell/linux64/158.0.8127.88/chrome-headless-shell',args:['--no-sandbox','--enable-unsafe-webgpu','--use-angle=vulkan','--enable-features=Vulkan','--disable-vulkan-surface','--ignore-gpu-blocklist']})
for(const w of [1440,375]){
const p=await b.newPage({viewport:{width:w,height:w>800?900:812},hasTouch:w<800,reducedMotion:'reduce'})
const errors=[];p.on('pageerror',e=>errors.push(e.message))
await p.goto('http://127.0.0.1:8743/ideje/');await p.waitForTimeout(3000)
const info=p.locator('.idea-info')
assert.equal(await info.count(),6)
await p.screenshot({path:`ideas-closed-${w}.jpg`,quality:80})
const tap=async i=>w<800?info.nth(i).tap():info.nth(i).click()
await tap(0);await tap(2)
assert.equal(await p.locator('.idea-note:not([hidden])').count(),2)
assert.equal(await info.nth(0).getAttribute('aria-expanded'),'true')
await p.waitForTimeout(400)
await p.screenshot({path:`ideas-open-${w}.jpg`,quality:80})
await tap(0)
assert.equal(await p.locator('.idea-note:not([hidden])').count(),1)
assert.equal(await p.evaluate(()=>pos),2)
assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),w)
assert.deepEqual(errors,[])
console.log(w,'ideas ok');await p.close()}
await b.close()})().catch(e=>{console.error(e);process.exit(1)})
