const {chromium}=require('/home/jj/.t3/runtime/versions/0.1.16/node_modules/playwright-core')
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:'/home/jj/.t3/tools/chrome-headless-shell/linux64/158.0.8127.88/chrome-headless-shell',args:['--no-sandbox']})
 const errors=[]
 const p=await b.newPage({viewport:{width:1440,height:950},reducedMotion:'reduce'})
 p.setDefaultTimeout(4500)
 await p.context().setOffline(true)
 p.on('pageerror',err=>errors.push(err.message))
 await p.goto('file://'+process.cwd()+'/BuildMore.html')
 const tiles=p.locator('.tile')
 const count=await tiles.count()
 await tiles.first().click()
 const jump=p.locator('.jump')
 for(let i=0;i<count;i++){
  const f=p.frameLocator('article iframe')
  await f.locator('h1').first().waitFor()
  await p.waitForTimeout(250)
  const n=await p.locator('article iframe').getAttribute('title')
  for(const key of ['about','theme','schedule','partners','faq','apply','home']){
   await jump.selectOption(key)
   await p.waitForTimeout(n==='Razgovor'?460:90)
   const result=await f.locator('body').evaluate((body,key)=>{
    const d=body.ownerDocument,w=d.defaultView
    if(key==='home')return w.scrollY<100
    if(typeof w.buildMoreTour==='function')return true
    const e=d.querySelector('[data-tour="'+key+'"]'),r=e?.getBoundingClientRect()
    return !!r&&r.top<w.innerHeight&&r.bottom>0
   },key)
   if(!result)errors.push(n+' '+key)
  }
  console.log(n,await f.locator('body').evaluate(e=>e.scrollWidth))
  if(i<count-1)await p.getByRole('button',{name:'Sljedeća verzija'}).click()
 }
 await p.getByRole('button',{name:'Sve verzije'}).click()
 await p.getByText('Usporedi dvije').click()
 await tiles.first().click()
 await tiles.nth(1).click()
 await p.waitForTimeout(750)
 await jump.selectOption('schedule')
 await p.waitForTimeout(450)
 assert.equal(await p.locator('article iframe').count(),2)
 console.log('side by side',await p.locator('article iframe').evaluateAll(fs=>fs.map(f=>[f.title,f.contentWindow.scrollY])))
 await p.getByRole('button',{name:'Sve verzije'}).click()
 await p.setViewportSize({width:320,height:780})
 await tiles.last().click()
 await p.waitForTimeout(350)
 console.log('mobile controls',await p.locator('section').boundingBox(),errors)
 await b.close()
 if(errors.length)process.exitCode=1
})().catch(err=>{console.error(err);process.exit(1)})
