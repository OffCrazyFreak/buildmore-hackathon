const {chromium}=require('/home/jj/.t3/runtime/versions/0.1.16/node_modules/playwright-core');
(async()=>{const browser=await chromium.launch({executablePath:'/home/jj/.t3/tools/chrome-headless-shell/linux64/158.0.8127.88/chrome-headless-shell',args:['--no-sandbox']});
const assert=require('node:assert/strict')
const url='http://127.0.0.1:8743/'
const p=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'})
p.setDefaultTimeout(9000)
p.on('pageerror',e=>console.log('ERROR',e.message))
async function loaded(){
 await p.waitForFunction(()=>stage.children.length&&[...stage.children].every(f=>f.ready))
 await p.waitForTimeout(220)
}
async function status(){
 const info=await p.evaluate(()=>[location.hash,part,progress,...Array.from(stage.children,f=>[f.title,f.contentWindow.scrollY,anchors(f).map(p=>p.y)])])
 console.log(JSON.stringify(info))
 return info
}
await p.goto(url)
await p.click('#overview')
await p.click('[data-key=schedule]')
await p.reload()
assert.equal(await p.locator('[data-key=schedule]').getAttribute('aria-pressed'),'true')
await p.getByText('Usporedi dvije').click()
await p.locator('.tile').nth(1).click()
await p.locator('.tile').nth(3).click()
await loaded()
await status()
for(const slot of [0,1]){
 const box=await p.locator('iframe').nth(slot).boundingBox()
 await p.mouse.move(box.x+box.width*.73,box.y+box.height*.52)
 await p.mouse.wheel(0,320)
 await p.waitForTimeout(420)
 const state=await status()
 assert(state[2]>.01)
 for(const [name,y,points] of state.slice(3)){
  const index=['home','about','theme','schedule','partners','faq','apply'].indexOf(state[1])
  assert(Math.abs(points[index]+(points[index+1]-points[index])*state[2]-y)<2)
 }
}
const previous=await status()
await p.reload()
await loaded()
assert.deepEqual(await status(),previous)
await p.click('#phone')
await p.selectOption('.jump','faq')
await p.reload()
await loaded()
assert.equal((await status())[0],'#ponoc+zvijezde/faq/mobile')
await p.goBack()
await loaded()
await status()
await p.goto(url+'#jutro/home')
await loaded()
await p.frameLocator('iframe').locator('.actions a[href="#schedule"]').click()
await p.waitForTimeout(300)
assert.equal((await status())[0],'#jutro/schedule')
await p.locator('[title="Sljedeća verzija"]').click()
await loaded()
assert.equal((await status())[0],'#ponoc/schedule')
await p.goto(url+'#razgovor+atlas/theme')
await loaded()
await status()
await browser.close()})().catch(err=>{console.error(err);process.exit(1)})
