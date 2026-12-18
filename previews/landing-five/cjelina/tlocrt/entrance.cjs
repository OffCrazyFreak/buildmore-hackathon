const {chromium}=require('/home/jj/.t3/runtime/versions/0.1.16/node_modules/playwright-core');
(async()=>{const browser=await chromium.launch({executablePath:'/home/jj/.t3/tools/chrome-headless-shell/linux64/158.0.8127.88/chrome-headless-shell',args:['--no-sandbox']});
const p=await browser.newPage({viewport:{width:1280,height:800},reducedMotion:'reduce'})
p.on('pageerror',console.error)
await p.goto('file://'+process.cwd()+'/tlocrt/index.html')
await p.waitForTimeout(500)
for(const pos of [3,3.47,3.58,3.69]){
 await p.evaluate(i=>draw(i),pos)
 await p.waitForTimeout(80)
 await p.screenshot({path:'/tmp/novifer'+pos+'.jpg'})
 console.log(pos)
}
await browser.close()})().catch(err=>{console.error(err);process.exit(1)})
