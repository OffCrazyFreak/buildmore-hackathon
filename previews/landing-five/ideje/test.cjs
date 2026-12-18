const {chromium}=require('/home/jj/.t3/runtime/versions/0.1.16/node_modules/playwright-core');
(async()=>{const browser=await chromium.launch({executablePath:'/home/jj/.t3/tools/chrome-headless-shell/linux64/158.0.8127.88/chrome-headless-shell',args:['--no-sandbox']});
const p=await browser.newPage({viewport:{width:1440,height:940}})
p.on('pageerror',e=>console.log(e.message))
await p.context().setOffline(true)
await p.goto('file://'+process.cwd()+'/ideje/BuildMore.html')
for(const i of [0,1,2]){
await p.locator('#pair').click()
await p.locator('.tile').nth(i).click()
await p.locator('.tile').nth(i+3).click()
await p.waitForTimeout(600)
for(const f of p.frames().slice(1)) console.log(await f.evaluate(()=>[document.title,innerWidth,document.body.scrollWidth,!!document.querySelector('form')]))
await p.locator('section button').click()
}
await p.locator('[data-mode]').last().click()
await p.locator('.tile').first().click()
await p.waitForTimeout(500)
console.log(await p.frames()[1].evaluate(()=>innerWidth))
await browser.close()})()
