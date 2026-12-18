const {chromium}=require('/home/jj/.t3/runtime/versions/0.1.16/node_modules/playwright-core');
(async()=>{const browser=await chromium.launch({executablePath:'/home/jj/.t3/tools/chrome-headless-shell/linux64/158.0.8127.88/chrome-headless-shell',args:['--no-sandbox']});
for(const [i,name] of ['astra/a/index','restart/film','sparks','cinema/obzor','cinema/premijera','studio/nova'].entries()){
const p=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'})
p.on('pageerror',e=>console.log(name,e.message))
await p.goto('file://'+process.cwd()+'/'+name+'.html')
for(const width of [1440,375]){
 await p.setViewportSize({width,height:width===1440?900:812})
 await p.evaluate(()=>document.fonts.ready)
 await p.waitForTimeout(410)
 await p.screenshot({path:'izbor/'+i+'-'+width+'.jpg',quality:90})
}
await p.close()
}
await browser.close()})()
