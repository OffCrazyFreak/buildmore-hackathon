const {chromium}=require('/home/jj/.t3/runtime/versions/0.1.16/node_modules/playwright-core');
(async()=>{const browser=await chromium.launch({executablePath:'/home/jj/.t3/tools/chrome-headless-shell/linux64/158.0.8127.88/chrome-headless-shell',args:['--no-sandbox']});
const p=await browser.newPage({viewport:{width:1440,height:940}})
p.on('pageerror',e=>console.log(e.message))
await p.goto('file://'+process.cwd()+'/BuildMore.html')
for(let i=0;i<3;i++){
await p.locator('nav button').nth(i).click()
await p.waitForTimeout(700)
const f=p.frames()[1]
console.log(i,await f.evaluate(()=>[document.title,innerWidth,innerHeight,document.body.scrollWidth,Array.from(document.querySelectorAll('button,a,summary')).filter(el=>el.offsetWidth).map(el=>el.textContent.trim().slice(0,28)).slice(0,25)]))
await p.locator('#phone').click()
await p.waitForTimeout(300)
console.log(await f.evaluate(()=>[innerWidth,document.body.scrollWidth]))
await p.locator('#phone').click()
}
await browser.close()})()
