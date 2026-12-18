const {chromium}=require('/home/jj/.t3/runtime/versions/0.1.16/node_modules/playwright-core');
(async()=>{const browser=await chromium.launch({executablePath:'/home/jj/.t3/tools/chrome-headless-shell/linux64/158.0.8127.88/chrome-headless-shell',args:['--no-sandbox']});
const errors=[]
for(const width of [1440,375]){
 const page=await browser.newPage({viewport:{width,height:width===375?812:900},reducedMotion:'reduce',hasTouch:width===375})
 page.on('pageerror',e=>errors.push(String(e)))
 for(const name of ['nova','ulaz','val','radar','kosara']){
 await page.goto('file://'+process.cwd()+'/'+name+'.html')
 await page.evaluate(()=>document.fonts.ready)
 await page.waitForTimeout(160)
 await page.screenshot({path:name+width+'.jpg',quality:90})
 console.log(name,width,await page.evaluate(()=>[document.body.scrollWidth,document.querySelector('.opening').offsetHeight,document.querySelector('h1').scrollWidth,document.querySelector('.intro').offsetWidth]))
 await page.locator('#faq summary').first().click()
 if(!await page.locator('#faq details').first().evaluate(d=>d.open))errors.push(name)
 await page.locator('.intro .cta').click()
 if(!page.url().endsWith('#prijava'))errors.push(name+' cta')
 }
 await page.close()
}
console.log(errors)
await browser.close()})()
