const {chromium}=require('/home/jj/.t3/runtime/versions/0.1.16/node_modules/playwright-core');
(async()=>{const browser=await chromium.launch({executablePath:'/home/jj/.t3/tools/chrome-headless-shell/linux64/158.0.8127.88/chrome-headless-shell',args:['--no-sandbox']});
for(const width of [375,1440]){
const p=await browser.newPage({viewport:{width,height:850}})
p.setDefaultTimeout(3500)
p.on('pageerror',console.log)
await p.goto('file://'+process.cwd()+'/ideje/BuildMore.html')
await p.locator('.tile').first().click()
const f=p.frameLocator('iframe')
await f.locator('.prompt [data-q=theme]').click()
await f.locator('.glass').waitFor()
await p.waitForTimeout(1000)
await f.locator('footer .all').click()
await f.locator('dialog [data-q=apply]').click()
await f.locator('form').waitFor()
console.log(width,await p.locator('select').first().inputValue(),await p.locator('option').count())
await p.getByRole('button',{name:'Sljedeća verzija'}).click()
console.log(await p.locator('iframe').getAttribute('title'))
await p.close()
}
await browser.close()})().catch(err=>{console.error(err);process.exit(1)})
