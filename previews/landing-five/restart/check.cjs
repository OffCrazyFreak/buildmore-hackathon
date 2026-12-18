const {chromium}=require('/home/jj/.t3/runtime/versions/0.1.16/node_modules/playwright-core');
(async()=>{const browser=await chromium.launch({executablePath:'/home/jj/.t3/tools/chrome-headless-shell/linux64/158.0.8127.88/chrome-headless-shell',args:['--no-sandbox']});
const errs=[]
await Promise.all([375,1440].map(async width=>{
const p=await browser.newPage({viewport:{width,height:width===375?812:900},reducedMotion:'reduce'})
p.on('pageerror',e=>errs.push(e.message))
for(const name of ['film','desk','list','ruta','poruke']){
await p.goto('file://'+process.cwd()+'/'+name+'.html')
await p.evaluate(()=>document.fonts.ready)
await p.waitForTimeout(140)
await p.screenshot({path:name+width+'.jpg',quality:90})
for(const id of ['vrh','tema','raspored','faq','partneri','prijava']){
 const size=await p.evaluate(async id=>{location.hash=id;await new Promise(r=>requestAnimationFrame(r));return [document.body.scrollWidth,document.getElementById(id).offsetHeight]},id)
 if(size[0]>width||!size[1])console.log(name,width,id,size)
}
}
await p.close()
}))
console.log([...new Set(errs)]);await browser.close()})()
