const {chromium}=require('/home/jj/.t3/runtime/versions/0.1.16/node_modules/playwright-core');
(async()=>{const browser=await chromium.launch({executablePath:'/home/jj/.t3/tools/chrome-headless-shell/linux64/158.0.8127.88/chrome-headless-shell',args:['--no-sandbox']});
const p=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'})
const assert=require('node:assert/strict')
const url='http://127.0.0.1:8743/#tlocrt+prelet/'
const errors=[]
p.on('pageerror',err=>errors.push(err.message))
p.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())})
await p.goto(url+'theme')
async function check(part){
 await p.waitForFunction(part=>{
  const frames=[...document.querySelectorAll('iframe')]
  return frames.length===2&&frames.every(f=>f.ready&&f.contentWindow.scrollY===f.contentWindow.innerHeight*part)
 },part)
}
await check(2)
await p.screenshot({path:'/tmp/tlpair.jpg'})
await p.mouse.move(240,270)
await p.mouse.wheel(0,200)
await check(3)
assert.equal(p.url(),url+'schedule')
await p.reload()
await check(3)
await p.mouse.move(1080,225)
await p.mouse.wheel(0,-200)
await check(2)
assert.equal(p.url(),url+'theme')
assert.deepEqual(errors,[])
console.log('compare ok')
await browser.close()})().catch(err=>{console.error(err);process.exit(1)})
