const {chromium}=require('/home/jj/.t3/runtime/versions/0.1.16/node_modules/playwright-core');
(async()=>{const browser=await chromium.launch({executablePath:'/home/jj/.t3/tools/chrome-headless-shell/linux64/158.0.8127.88/chrome-headless-shell',args:['--no-sandbox']});
const assert=require('node:assert/strict')
const base='http://127.0.0.1:8743/#prelet/'
const m=await browser.newPage({viewport:{width:375,height:812},hasTouch:true})
await m.goto(base+'home')
await m.waitForTimeout(500)
const cdp=await m.context().newCDPSession(m)
for(const [type,y] of [['touchStart',580],['touchMove',320],['touchEnd',0]]){
 await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:y?[{x:170,y}]:[]})
}
await m.waitForTimeout(1900)
console.log(m.url())
assert.equal(m.url(),base+'about')
await browser.close()})().catch(err=>{console.error(err);process.exit(1)})
