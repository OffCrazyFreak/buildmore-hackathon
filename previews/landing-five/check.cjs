const {chromium}=require('/home/jj/.t3/runtime/versions/0.1.16/node_modules/playwright-core');
(async()=>{
const browser=await chromium.launch({executablePath:'/home/jj/.t3/tools/chrome-headless-shell/linux64/158.0.8127.88/chrome-headless-shell',args:['--no-sandbox']});
const page=await browser.newPage({reducedMotion:'reduce'});
page.on('pageerror',console.error);
for(const name of ['cube','poster','terrain','wave','paper','sparks']){
await page.goto('file://'+process.cwd()+'/'+name+'.html');
for(const width of [1440,1024,768,390,375,320]){
await page.setViewportSize({width,height:width>900?900:830});
await page.evaluate(()=>document.fonts.ready);
await page.waitForTimeout(70);
const problems=await page.evaluate(()=>[...document.querySelectorAll('h1,h2,.facts,header,section,form')].filter(el=>el.scrollWidth>el.clientWidth+2).map(el=>el.tagName+el.scrollWidth));
if(problems.length) console.log(name,width,problems);
if([1440,375].includes(width))await page.screenshot({path:name+width+'.png'});
}
await page.selectOption('select','4');
await page.fill('[name=tim]','Ekipa');
await page.fill('[name=ime]','Test');
await page.fill('[name=email]','test@example.org');
await page.fill('[name=faks]','FER');
await page.fill('textarea','Proba');
for(const el of await page.locator('.check input').all())await el.check();
await page.locator('form button').click();
if(!await page.locator('output').innerText())throw Error(name);
await page.selectOption('select','1');
if(await page.locator('#team').isVisible())throw Error('team');
if(name==='sparks') { if(await page.locator('#pause').count()) throw Error('pause'); } else { await page.click('#pause'); await page.click('#pause'); }
console.log(name,'ok');
}
await browser.close();
})().catch(err=>{console.error(err);process.exit(1)});
