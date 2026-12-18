const {chromium}=require('/home/jj/.t3/runtime/versions/0.1.16/node_modules/playwright-core');
(async()=>{const browser=await chromium.launch({executablePath:'/home/jj/.t3/tools/chrome-headless-shell/linux64/158.0.8127.88/chrome-headless-shell',args:['--no-sandbox']});
const p=await browser.newPage({viewport:{width:1440,height:940}})
p.on('pageerror',e=>console.log(e.message))
await p.context().setOffline(true)
await p.goto('file://'+process.cwd()+'/ideje/BuildMore.html')
for(const i of [0,1]){
await p.locator('.tile').nth(i).click()
await p.waitForTimeout(500)
const f=p.frames()[1]
await f.getByText('Prijavi se',{exact:false}).first().click({timeout:2600})
await p.waitForTimeout(300)
console.log(i,await f.locator('form').isVisible())
await p.getByRole('button',{name:'Sve verzije'}).click()
}
await browser.close()})()
