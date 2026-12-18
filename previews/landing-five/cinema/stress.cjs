const {chromium}=require('/home/jj/.t3/runtime/versions/0.1.16/node_modules/playwright-core');
(async()=>{const browser=await chromium.launch({executablePath:'/home/jj/.t3/tools/chrome-headless-shell/linux64/158.0.8127.88/chrome-headless-shell',args:['--no-sandbox']});
const p=await browser.newPage({viewport:{width:1440,height:900}})
await p.addInitScript(()=>{const raf=window.requestAnimationFrame;window.values=[];window.requestAnimationFrame=function(fn){return raf.call(window,t=>{if(fn.name==='tick')values.push([t-last,Math.max(...letters.letters.map(l=>Math.abs(l.y))) ]);fn(values.length===1?t-500:t)})}})
await p.goto('file://'+process.cwd()+'/../restart/film.html')
await p.waitForTimeout(1200)
console.log(await p.evaluate(()=>values.slice(0,5)));await browser.close()})()
