const {chromium}=require('/home/jj/.t3/runtime/versions/0.1.16/node_modules/playwright-core');
(async()=>{const browser=await chromium.launch({executablePath:'/home/jj/.t3/tools/chrome-headless-shell/linux64/158.0.8127.88/chrome-headless-shell',args:['--no-sandbox']});
const assert=require('node:assert/strict')
const errors=[]
for(const width of [1440,375]){
 const p=await browser.newPage({viewport:{width,height:width===375?812:900},hasTouch:width===375})
 p.on('pageerror',err=>{errors.push(err.message);console.error(err)})
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await p.goto('http://127.0.0.1:8743/modeli/?lokacija=Zrinjevac&a=2&b=3')
 await p.waitForTimeout(1400)
 assert.equal(await p.inputValue('#right'),'Boje')
 await p.screenshot({path:'/tmp/park'+width+'.jpg'})
 await p.selectOption('#place','FER')
 await p.screenshot({path:'/tmp/boje'+width+'.jpg'})
 await p.selectOption('#right','OpenFreeMap')
 await p.selectOption('#left','Boje')
 await p.reload()
 assert.equal(await p.inputValue('#left'),'Boje')
 assert(await p.evaluate(()=>document.documentElement.scrollWidth===innerWidth))
 await p.close()
 console.log(width,errors)
}
assert.deepEqual(errors,[])
await browser.close()})().catch(err=>{console.error(err);process.exit(1)})
