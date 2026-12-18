const {chromium}=require('/home/jj/.t3/runtime/versions/0.1.16/node_modules/playwright-core');
(async()=>{const browser=await chromium.launch({executablePath:'/home/jj/.t3/tools/chrome-headless-shell/linux64/158.0.8127.88/chrome-headless-shell',args:['--no-sandbox']});
const assert=require('node:assert/strict')
const url='http://127.0.0.1:8743/'
const p=await browser.newPage({viewport:{width:375,height:812},hasTouch:true,isMobile:true,reducedMotion:'reduce'})
p.setDefaultTimeout(7500)
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
await p.goto(url+'#ponoc+zvijezde/schedule/mobile')
await p.waitForFunction(()=>stage.children.length===2&&[...stage.children].every(f=>f.ready))
const cdp=await p.context().newCDPSession(p)
for(const i of [0,1]){
 const box=await p.locator('iframe').nth(i).boundingBox()
 const before=await p.evaluate(()=>[...stage.children].map(f=>f.contentWindow.scrollY))
 const x=130,y=Math.round(box.y+box.height*.8)
 for(let k=0;k<8;k++){
  await cdp.send('Input.dispatchTouchEvent',{type:k?'touchMove':'touchStart',touchPoints:[{x,y:y-18*k}]})
  await p.waitForTimeout(48)
 }
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
 await p.waitForTimeout(550)
 const after=await p.evaluate(()=>[...stage.children].map(f=>f.contentWindow.scrollY))
 console.log(before,after,p.url())
 assert(after.every((a,j)=>a>before[j]))
}
assert.deepEqual(errors,[])
assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
await browser.close()})().catch(err=>{console.error(err);process.exit(1)})
