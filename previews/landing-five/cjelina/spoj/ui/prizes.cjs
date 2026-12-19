const {chromium}=require('/home/jj/.t3/runtime/versions/0.1.16/node_modules/playwright-core');
const assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({executablePath:'/home/jj/.t3/tools/chrome-headless-shell/linux64/158.0.8127.88/chrome-headless-shell',args:['--no-sandbox','--enable-unsafe-webgpu','--use-angle=vulkan','--enable-features=Vulkan','--disable-vulkan-surface','--ignore-gpu-blocklist']})
for(const w of [1440,375]){
const p=await b.newPage({viewport:{width:w,height:w>800?900:812},hasTouch:w<800,reducedMotion:'reduce'})
await p.goto('http://127.0.0.1:8743/ideje/');await p.waitForFunction(()=>pos===2&&!locked)
const link=p.locator('#ideas [data-go]')
w<800?await link.tap():await link.click()
await p.waitForFunction(()=>pos===6&&!locked)
assert.ok(p.url().endsWith('/pitanja/'))
assert.equal(await p.locator('#videoWall details',{hasText:'Što se može osvojiti'}).count(),1)
console.log(w,'prizes ok',await p.evaluate(()=>document.documentElement.scrollWidth))
await p.close()}
await b.close()})().catch(e=>{console.error(e);process.exit(1)})
