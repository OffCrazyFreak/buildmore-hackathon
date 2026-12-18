const {chromium}=require('/home/jj/.t3/runtime/versions/0.1.16/node_modules/playwright-core');
(async()=>{const browser=await chromium.launch({executablePath:'/home/jj/.t3/tools/chrome-headless-shell/linux64/158.0.8127.88/chrome-headless-shell',args:['--no-sandbox']});
const p=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'})
await p.goto('http://127.0.0.1:8743/#prelet+zvijezde/home')
await p.waitForTimeout(800)
await p.mouse.move(222,350)
await p.mouse.wheel(0,320)
await p.waitForTimeout(600)
console.log(p.url(),await p.evaluate(()=>Array.from(document.querySelectorAll('iframe'),f=>f.contentWindow.scrollY)))
await browser.close()})()
