const {chromium}=require('/home/jj/.t3/runtime/versions/0.1.16/node_modules/playwright-core');
(async()=>{const browser=await chromium.launch({executablePath:'/home/jj/.t3/tools/chrome-headless-shell/linux64/158.0.8127.88/chrome-headless-shell',args:['--no-sandbox']});
const p=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'})
p.on('pageerror',e=>console.log(e.stack))
p.on('console',e=>console.log(e.text().slice(0,180)))
for(const name of ['jutro','ponoc','atlas']){
 await p.goto('file://'+process.cwd()+'/../'+name+'/index.html')
 const stage=p.locator('.fer-stage')
 await stage.scrollIntoViewIfNeeded()
 await p.waitForTimeout(1400)
 console.log(name,await stage.boundingBox(),await p.locator('.fer-world').getAttribute('class'))
 await p.addStyleTag({content:'html,body{background:transparent!important}body:before,body:after{display:none!important}'})
 await stage.screenshot({path:name+'.png',omitBackground:true})
 if(name==='jutro'){
 await p.click('[data-view=top]')
 await p.waitForTimeout(350)
 await stage.screenshot({path:'above.png'})
 }
}
await browser.close()})().catch(e=>{console.log(e);process.exit(1)})
