const {chromium}=require('/home/jj/.t3/runtime/versions/0.1.16/node_modules/playwright-core');
(async()=>{const browser=await chromium.launch({executablePath:'/home/jj/.t3/tools/chrome-headless-shell/linux64/158.0.8127.88/chrome-headless-shell',args:['--no-sandbox']});
const path=require('node:path')
const {pathToFileURL}=require('node:url')
const fs=require('node:fs')
for(const dir of process.argv.slice(2)){
const errors=new Set()
for(const width of [1440,375,768,320]){
const p=await browser.newPage({viewport:{width,height:width===1440?900:812},hasTouch:width<500,reducedMotion:width===768?'reduce':'no-preference'})
p.on('pageerror',e=>errors.add(e.message))
p.on('request',r=>{if(/^https?:/.test(r.url()))errors.add('remote '+r.url().slice(0,100))})
await p.context().setOffline(true)
await p.addInitScript(()=>{window.positions=[];requestAnimationFrame(function test(){const h=document.querySelector('h1');if(h){let b=h.getBoundingClientRect();positions.push([b.x,b.y,b.width,b.height])}if(positions.length<12)requestAnimationFrame(test)})})
await p.goto(pathToFileURL(path.resolve(dir,'index.html')).href)
await p.evaluate(()=>document.fonts.ready)
await p.waitForTimeout(720)
console.log(dir,width,await p.evaluate(()=>({width:document.documentElement.scrollWidth,title:[...new Set(positions.map(String))].slice(0,3),links: Array.from(document.querySelectorAll('a[href^="#"]')).map(a=>a.hash.slice(1)).filter(id=>id&&!document.getElementById(id)),forms:document.forms.length})))
if(width===1440||width===375){
await p.screenshot({path:dir+width+'.jpg',quality:90})
await p.evaluate(()=>scrollBy(0,innerHeight*1.35))
await p.waitForTimeout(550)
await p.screenshot({path:dir+width+'-lower.jpg',quality:84})
if(width===375)await p.touchscreen.tap(22,310);else await p.mouse.click(18,330)
}
await p.close()
}
console.log(dir,[...errors])
}
await browser.close()})().catch(err=>{console.error(err);process.exit(1)})
