const {chromium}=require('/home/jj/.t3/runtime/versions/0.1.16/node_modules/playwright-core');
(async()=>{const browser=await chromium.launch({executablePath:'/home/jj/.t3/tools/chrome-headless-shell/linux64/158.0.8127.88/chrome-headless-shell',args:['--no-sandbox']});
const p=await browser.newPage({viewport:{width:1440,height:940}})
p.on('pageerror',e=>console.log(e.message))
await p.goto('file://'+process.cwd()+'/BuildMore.html')
for(let i=0;i<3;i++){
await p.locator('nav button').nth(i).click()
await p.waitForTimeout(500)
const f=p.frames()[1]
console.log(i,await f.evaluate(async()=>{const a=document.querySelector('a[href^="blob:"]');return a&& (await (await fetch(a.href)).blob()).size}))
await f.getByText(/Prijavi se/i).filter({visible:true}).last().click({timeout:3000})
await p.waitForTimeout(500)
console.log(i,await f.locator('form').isVisible())
}
await browser.close()})()
