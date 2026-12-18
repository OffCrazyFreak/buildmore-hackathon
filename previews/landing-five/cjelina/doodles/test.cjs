const {chromium}=require('/home/jj/.t3/runtime/versions/0.1.16/node_modules/playwright-core');
(async()=>{const browser=await chromium.launch({executablePath:'/home/jj/.t3/tools/chrome-headless-shell/linux64/158.0.8127.88/chrome-headless-shell',args:['--no-sandbox']});
const assert=require('node:assert/strict')
const url='http://127.0.0.1:8743/'
for(const width of [375,1440]){
 const mobile=width===375
 const p=await browser.newPage({viewport:{width,height:mobile?812:900},hasTouch:mobile})
 const errors=[]
 p.setDefaultTimeout(4500)
 p.on('pageerror',e=>errors.push(e.message))
 p.on('request',r=>{if(r.method()!=='GET'||!r.url().startsWith(url))errors.push(r.url().slice(0,40))})
 const hit=async l=>mobile?l.tap():l.click()
 await p.goto(url)
 assert.equal(await p.locator('.tile').count(),10)
 if(mobile)await hit(p.locator('#phone'))
 await hit(p.locator('#overview'))
 for(const k of ['home','about','theme','partners','faq','apply','schedule']){
  await hit(p.locator('[data-key='+k+']'))
  await p.waitForFunction(k=>[...document.images].every(i=>i.naturalWidth>0&&i.src.endsWith(k+'.jpg')),k)
 }
 await hit(p.getByText('Usporedi dvije'))
 for(const i of [0,1])await hit(p.locator('.tile').nth(i))
 for(const i of [0,1]){
  const f=p.frameLocator('iframe').nth(i)
  await hit(f.locator('.times button').last())
  assert(await f.getByText('Pokaži što radi',{exact:true}).isVisible())
 }
 await p.selectOption('.jump','faq')
 await hit(p.getByText('← Sve verzije'))
 await hit(p.locator('.tile').first())
 await hit(p.locator('[title="Sljedeća verzija"]'))
 const f=p.frameLocator('iframe')
 await f.locator('body.night').waitFor()
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 await hit(p.locator('[title="Prethodna verzija"]'))
 await f.locator('body.day').waitFor()
 for(const name of ['jutro','ponoc']){
  await p.goto(url+name+'/')
  if(mobile)await hit(p.locator('header button'))
  await hit(p.locator('nav a[href="#faq"]'))
  await p.waitForTimeout(1250)
  await hit(p.locator('summary').first())
  assert(await p.locator('details').first().evaluate(d=>d.open))
  assert(await p.locator('img').evaluate(i=>i.naturalWidth>0))
  await hit(p.locator('#up'))
  await p.waitForTimeout(1400)
  assert.equal(await p.evaluate(()=>scrollY),0)
  await hit(p.locator('.hero .cta'))
  await p.waitForTimeout(1450)
  assert(await p.locator('.note').isInViewport?.()??await p.locator('.note').evaluate(e=>e.getBoundingClientRect().top<innerHeight))
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 }
 console.log(width,errors)
 assert.deepEqual(errors,[])
 await p.close()
}
await browser.close()})().catch(err=>{console.error(err);process.exit(1)})
