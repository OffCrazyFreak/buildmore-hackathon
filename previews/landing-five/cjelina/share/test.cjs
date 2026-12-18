const {chromium}=require('/home/jj/.t3/runtime/versions/0.1.16/node_modules/playwright-core');
(async()=>{const browser=await chromium.launch({executablePath:'/home/jj/.t3/tools/chrome-headless-shell/linux64/158.0.8127.88/chrome-headless-shell',args:['--no-sandbox']});
const p=await browser.newPage({viewport:{width:1440,height:940},reducedMotion:'reduce'})
p.on('pageerror',e=>console.log(e.message))
p.setDefaultTimeout(10000)
await p.goto('https://preview.buildmore.pingai.eu/')
await p.click('#overview')
await p.click('[data-key=schedule]')
await p.waitForFunction(()=>[...document.images].every(i=>i.naturalWidth>0))
for(let i=0;i<7;i++){
await p.locator('.tile').nth(i).click()
const f=p.frameLocator('article iframe')
await f.locator('h1').first().waitFor({state:'attached'})
await p.waitForTimeout(600)
console.log(i,await f.locator('body').evaluate(b=>[b.ownerDocument.title,b.ownerDocument.defaultView.scrollY]))
await p.getByRole('button',{name:'Sve verzije'}).click()
}
await p.setViewportSize({width:375,height:812})
await p.click('#phone')
await p.click('[data-key=partners]')
await p.waitForFunction(()=>[...document.images].every(i=>i.naturalWidth>0))
console.log('mobile',await p.evaluate(()=>document.body.scrollWidth))
await browser.close()})().catch(err=>{console.error(err);process.exit(1)})
