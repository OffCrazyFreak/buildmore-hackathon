const {chromium}=require('/home/jj/.t3/runtime/versions/0.1.16/node_modules/playwright-core');
(async()=>{const browser=await chromium.launch({executablePath:'/home/jj/.t3/tools/chrome-headless-shell/linux64/158.0.8127.88/chrome-headless-shell',args:['--no-sandbox']});
const p=await browser.newPage({viewport:{width:375,height:812},hasTouch:true})
p.on('pageerror',console.error)
await p.goto('file://'+process.cwd()+'/Iskre.html')
for(let i=0;i<6;i++){
 await p.locator('button').nth(i).click()
 await p.waitForTimeout(450)
 const f=p.frames()[1]
 await f.waitForSelector('#field')
 const name=await f.evaluate(()=>document.body.className)
 await f.evaluate(()=>document.querySelector('#tema').scrollIntoView({behavior:'instant'}))
 await p.waitForTimeout(240)
 await p.touchscreen.tap(155,404)
 const hit=await f.evaluate(()=>[pointer.down,pointer.x,getComputedStyle(windowModel).getPropertyValue('--fog'),document.body.scrollWidth])
 await p.mouse.move(275,462)
 await p.mouse.down()
 const down=await f.evaluate(()=>pointer.down)
 await p.mouse.up()
 console.log(name,hit,down)
 await f.evaluate(()=>document.querySelector('.intro .cta').click())
 await p.waitForTimeout(120)
 console.log(await f.evaluate(()=>location.hash))
}
await browser.close()})()
