const {chromium}=require('/home/jj/.t3/runtime/versions/0.1.16/node_modules/playwright-core');
(async()=>{const browser=await chromium.launch({executablePath:'/home/jj/.t3/tools/chrome-headless-shell/linux64/158.0.8127.88/chrome-headless-shell',args:['--no-sandbox']});
const fs=require('fs')
const p=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'})
await p.goto('http://localhost:3000/',{timeout:100000,waitUntil:'domcontentloaded'})
await p.waitForTimeout(2200)
console.log((await p.locator('body').innerText()).slice(0,350))
await p.screenshot({path:'ping/ref.jpg'})
for(const el of await p.locator('main section').all()){await el.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await p.waitForTimeout(420)};await p.waitForTimeout(1300)
const result=await p.evaluate(()=>({
 sections:[...document.querySelectorAll('main section')].map(e=>e.outerHTML),
 header:document.querySelector('header')?.outerHTML,
 root:[document.documentElement.className,document.body.className,document.querySelector('main')?.className],
 css:[...document.styleSheets].filter(s=>s.href?.startsWith(location.origin)).map(s=>[s.href,[...s.cssRules].map(r=>r.cssText).join('\n')])
}))
console.log(result.root,result.sections.length,result.css.map(x=>x[1].length))
fs.writeFileSync('ping/ref.json',JSON.stringify(result))
await browser.close()})().catch(err=>{console.error(err);process.exit(1)})
