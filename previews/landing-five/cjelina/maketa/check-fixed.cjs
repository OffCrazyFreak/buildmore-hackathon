const {chromium}=require('/home/jj/.t3/runtime/versions/0.1.16/node_modules/playwright-core');
(async()=>{const browser=await chromium.launch({executablePath:'/home/jj/.t3/tools/chrome-headless-shell/linux64/158.0.8127.88/chrome-headless-shell',args:['--no-sandbox']});
const assert=require('node:assert/strict')
for(const width of [375,1440]){
const p=await browser.newPage({viewport:{width,height:width===375?812:900},hasTouch:width===375})
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
for(const n of ['ponoc','jutro','zvijezde']){
 await p.goto('http://127.0.0.1:8743/#'+n+'/schedule')
 const f=p.frameLocator('article iframe')
 const area=f.locator('[data-tour=schedule]')
 const img=area.locator('img')
 await img.waitFor({timeout:5000})
 await img.evaluate(i=>i.decode())
 await p.waitForTimeout(450)
 assert.equal(await area.locator('a,button,canvas,dialog').count(),0)
 assert.equal(await area.locator('dl:visible').count(),3)
 assert(!((await area.innerText()).includes('Plan FER-a')))
 const rect=await img.boundingBox()
 assert(rect.y>0&&rect.y<650)
 const x=rect.x+rect.width/2,y=rect.y+rect.height/2
 if(width===375)await p.touchscreen.tap(x,y)
 else{await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+90,y+15);await p.mouse.up()}
 assert.deepEqual(await img.boundingBox(),rect)
 assert.deepEqual(errors,[])
 console.log(n,width,rect.y)
}
await p.close()
}
await browser.close()})().catch(err=>{console.error(err);process.exit(1)})
