const {chromium}=require('/home/jj/.t3/runtime/versions/0.1.16/node_modules/playwright-core');
(async()=>{const browser=await chromium.launch({executablePath:'/home/jj/.t3/tools/chrome-headless-shell/linux64/158.0.8127.88/chrome-headless-shell',args:['--no-sandbox','--enable-unsafe-webgpu','--use-angle=vulkan','--enable-features=Vulkan','--disable-vulkan-surface','--ignore-gpu-blocklist']});
const assert=require('node:assert/strict')
const errors=[]
async function openCity(reducedMotion){
 const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion})
 page.on('pageerror',error=>errors.push(error.message))
 await page.goto('http://127.0.0.1:8743/ideje/')
 await page.evaluate(()=>window.cityReady)
 return page
}
const page=await openCity('reduce')
const label=page.locator('#landmark.raised')
const panel=page.locator('#ideas')
assert.equal(await panel.evaluate(el=>{
 const {left,top}=el.getBoundingClientRect()
 return document.elementFromPoint(left+40,top+40).id
}),'world')
assert.ok(await panel.locator('a').evaluate(link=>{
 const r=link.getBoundingClientRect()
 return document.elementFromPoint(r.left+5,r.top+5)===link
}))
await panel.evaluate(el=>el.parentElement.style.left='10%')
await page.mouse.move(216,280)
await label.filter({hasText:'Toranj Cibona'}).waitFor({timeout:3000})
assert.equal(await page.evaluate(()=>document.elementFromPoint(216,280).id),'world')
await panel.evaluate(el=>el.parentElement.style.removeProperty('left'))
for(const [x,y,name] of [[216,280,'Toranj Cibona'],[165,333,'HOTO toranj'],[315,554,'Eurotower'],[408,201,'Hotel Westin'],[456,466,'FER · Zgrada B']]){
 await page.mouse.move(x,y)
 await label.filter({hasText:name}).waitFor({timeout:3000})
 assert.equal(await label.textContent(),name)
}
await page.mouse.move(413,460)
await label.waitFor({state:'hidden',timeout:3000})
await page.mouse.move(216,280)
await label.waitFor({timeout:3000})
await page.evaluate(()=>go(3))
await label.waitFor({state:'hidden',timeout:3000})
await page.close()
const live=await openCity('no-preference')
await live.evaluate(()=>{angle=0;lastOrbit=performance.now()})
await live.mouse.move(216,280)
await live.waitForSelector('#landmark.raised',{timeout:4000})
const before=await live.locator('#landmark').evaluate(pin=>pin.style.left)
await live.waitForFunction(left=>get('#landmark').style.left!==left,before,{timeout:3000})
await live.waitForTimeout(1100)
assert.equal(await live.locator('#landmark.raised').textContent({timeout:500}),'Toranj Cibona')
assert.equal(await live.locator('#landmark').evaluate(pin=>getComputedStyle(pin).opacity),'1')
await live.mouse.move(1100,220)
await live.waitForSelector('#landmark.raised',{state:'hidden',timeout:3000})
assert.deepEqual(errors,[])
console.log('Five landmarks, rotation, pointer exit and schedule OK')
await browser.close()})().catch(err=>{console.error(err);process.exit(1)})
