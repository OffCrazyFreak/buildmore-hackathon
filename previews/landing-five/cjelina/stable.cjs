const {chromium}=require('/home/jj/.t3/runtime/versions/0.1.16/node_modules/playwright-core');
(async()=>{const browser=await chromium.launch({executablePath:'/home/jj/.t3/tools/chrome-headless-shell/linux64/158.0.8127.88/chrome-headless-shell',args:['--no-sandbox']});
const path=require('node:path')
for(const n of process.argv.slice(2)){
const p=await browser.newPage({viewport:{width:1440,height:900}})
p.on('pageerror',console.error)
await p.addInitScript(()=>{window.positions=[];requestAnimationFrame(function test(){const h=document.querySelector('h1');if(h){let b=h.getBoundingClientRect();const letter=h.querySelector('.letter');positions.push([b.x,b.y,b.width,b.height,letter?letter.getBoundingClientRect().top:b.y])}if(positions.length<12)requestAnimationFrame(test)})})
await p.goto('file://'+path.resolve(n,'index.html'))
await p.waitForFunction(()=>positions.length===12)
console.log(n,await p.evaluate(()=>positions[0].map((v,i)=>Math.round(Math.max(...positions.map(a=>a[i]))-Math.min(...positions.map(a=>a[i]))))))
await p.close()
}
await browser.close()})()
