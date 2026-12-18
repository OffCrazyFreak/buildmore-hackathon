const {chromium}=require('/home/jj/.t3/runtime/versions/0.1.16/node_modules/playwright-core');
(async()=>{const browser=await chromium.launch({executablePath:'/home/jj/.t3/tools/chrome-headless-shell/linux64/158.0.8127.88/chrome-headless-shell',args:['--no-sandbox']});
const assert=require('node:assert/strict')
const url='http://127.0.0.1:8743/'
for (const name of ['jutro','ponoc']){
const p=await browser.newPage({viewport:{width:375,height:812},hasTouch:true,reducedMotion:'reduce'})
p.setDefaultTimeout(7500)
await p.goto(url+name+'/')
await p.locator('header button').tap()
await p.locator('.links a[href="#schedule"]').tap()
await p.locator('.fer-fixed img').waitFor()
assert.equal(await p.locator('#schedule button,#schedule a,#schedule canvas').count(),0)
await p.locator('header a.join').tap()
for(const [field,value] of [['ime','Test'],['email','test@example.invalid'],['faks','Test']])await p.fill('[name='+field+']',value)
for(const i of [1,2]){
 await p.locator('.controls .cta').tap()
 await p.locator('.stage').nth(i).waitFor()
 assert(!/[←-⇿]/u.test(await p.locator('body').innerText()))
}
console.log(name,'menu, 3D, form OK')
await p.close()
}
await browser.close()})().catch(err=>{console.error(err);process.exit(1)})
