const {chromium}=require('/home/jj/.t3/runtime/versions/0.1.16/node_modules/playwright-core');
(async()=>{const browser=await chromium.launch({executablePath:'/home/jj/.t3/tools/chrome-headless-shell/linux64/158.0.8127.88/chrome-headless-shell',args:['--no-sandbox']});
const page=await browser.newPage({viewport:{width:1280,height:900},reducedMotion:'reduce'});
page.on('pageerror',console.error);
await page.goto('file://'+process.cwd()+'/BuildMore.html');
for(const n of [0,1,2,3,4,5]){
await page.locator('button').nth(n).click();
await page.waitForTimeout(100);
const f=page.frames()[1];
await f.locator('.intro .cta').click({timeout:2200});
await page.waitForTimeout(100);
console.log(await f.evaluate(()=>[document.body.className,location.href,scrollY,document.querySelector('#prijava')?.getBoundingClientRect().top]));
}await browser.close()})()
