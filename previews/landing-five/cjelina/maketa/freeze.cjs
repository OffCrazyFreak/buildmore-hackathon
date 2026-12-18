const {chromium}=require('/home/jj/.t3/runtime/versions/0.1.16/node_modules/playwright-core');
(async()=>{const browser=await chromium.launch({executablePath:'/home/jj/.t3/tools/chrome-headless-shell/linux64/158.0.8127.88/chrome-headless-shell',args:['--no-sandbox']});
for(const width of [1440,375]){
 const p=await browser.newPage({viewport:{width,height:900},deviceScaleFactor:2,reducedMotion:'reduce'})
 for(const n of ['ponoc','jutro']){
  await p.goto('file://'+process.cwd()+'/'+n+'/index.html')
  await p.addStyleTag({content:'html,body{background:transparent!important}body:before,body:after,header,#up,#chaser{display:none!important}.fer-world .fer-stage{width:'+(width===375?'338':'642')+'px!important}.venue{position:static!important}'})
  const stage=p.locator('.fer-stage')
  await stage.scrollIntoViewIfNeeded()
  await p.locator('.fer-world.live').waitFor()
  await p.evaluate(()=>document.fonts.ready)
  await p.waitForTimeout(650)
  await stage.screenshot({path:'maketa/'+n+width+'.png',omitBackground:true})
  console.log(n,width,await stage.boundingBox())
 }
 await p.close()
}
await browser.close()})().catch(err=>{console.error(err);process.exit(1)})
