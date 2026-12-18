const {chromium}=require('/home/jj/.t3/runtime/versions/0.1.16/node_modules/playwright-core');
(async()=>{const browser=await chromium.launch({executablePath:'/home/jj/.t3/tools/chrome-headless-shell/linux64/158.0.8127.88/chrome-headless-shell',args:['--no-sandbox']});
const p=await browser.newPage({viewport:{width:960,height:664}})
const assert=require('node:assert/strict')
const errors=[]
p.on('pageerror',err=>errors.push(err.message))
await p.goto('file://'+process.cwd()+'/tlocrt/index.html')
await p.evaluate(()=>go(2))
await p.waitForFunction(()=>angle>0)
const first=await p.evaluate(()=>angle)
await p.waitForFunction(start=>angle>start,first)
console.log('rotacija',first,await p.evaluate(()=>angle))
assert.deepEqual(errors,[])
await browser.close()})().catch(err=>{console.error(err);process.exit(1)})
