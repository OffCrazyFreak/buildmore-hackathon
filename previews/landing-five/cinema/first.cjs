const {chromium}=require('/home/jj/.t3/runtime/versions/0.1.16/node_modules/playwright-core');
(async()=>{const browser=await chromium.launch({executablePath:'/home/jj/.t3/tools/chrome-headless-shell/linux64/158.0.8127.88/chrome-headless-shell',args:['--no-sandbox']});
for(const width of [375,1440]){
const p=await browser.newPage({viewport:{width,height:width===375?812:900}})
await p.addInitScript(()=>{window.samples=[];function sample(){const h=document.querySelector('h1');if(h){const r=h.getBoundingClientRect();samples.push([r.x,r.y,r.width,r.height])}if(samples.length<10)requestAnimationFrame(sample)}requestAnimationFrame(sample)})
for(const n of ['premijera','prototip','obzor']){
await p.goto('file://'+process.cwd()+'/'+n+'.html')
await p.waitForFunction(()=>samples.length===10)
console.log(width,n,await p.evaluate(()=>Array.from(new Set(samples.map(String)))))
}
await p.close()}
await browser.close()})()
