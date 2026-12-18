const {chromium}=require('/home/jj/.t3/runtime/versions/0.1.16/node_modules/playwright-core');
(async()=>{const browser=await chromium.launch({executablePath:'/home/jj/.t3/tools/chrome-headless-shell/linux64/158.0.8127.88/chrome-headless-shell',args:['--no-sandbox']});
const p=await browser.newPage({viewport:{width:375,height:812},hasTouch:true})
p.on('pageerror',console.error)
p.setDefaultTimeout(5000)
await p.context().setOffline(true)
await p.goto('file://'+process.cwd()+'/BuildMore.html')
const total=await p.locator('.tile').count()
await p.locator('.tile').first().tap()
for(let i=0;i<total;i++){
 const f=p.frameLocator('article iframe')
 const name=await p.locator('article iframe').getAttribute('title')
 await f.locator('header').getByText(/prijav/i).first().tap()
 await p.waitForTimeout(1000)
 console.log(name,await f.locator('body').evaluate(body=>[body.scrollWidth,body.ownerDocument.defaultView.scrollY,body.querySelector('form')?.getBoundingClientRect().top,body.querySelector('dialog[open]')?.id]))
 if(i<total-1)await p.getByRole('button',{name:'Sljedeća verzija'}).tap()
}
await browser.close()})().catch(err=>{console.error(err);process.exit(1)})
