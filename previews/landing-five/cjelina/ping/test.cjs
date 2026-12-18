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
 assert.equal(await p.locator('.tile').count(),11)
 for(const [i,n] of ['jutro','ponoc'].entries()){
  await hit(p.locator('.tile').nth(i))
  const f=p.frameLocator('article iframe')
  await f.locator('#cart').waitFor()
  console.log(n,width,await f.locator('h1').evaluate(e=>[getComputedStyle(e).fontFamily,...Array.from(e.ownerDocument.fonts).filter(o=>o.status==='loaded').map(o=>o.family)]))
  assert.equal(await f.locator('[data-tour]').count(),7)
  assert.equal(await f.locator('.agenda dl:visible').count(),3)
  assert.equal(await f.locator('.quote:visible').count(),mobile?6:3)
  await p.selectOption('.jump','home')
  if(!mobile){
   for(const name of ['Zagreb','Split','Osijek']) await f.locator('[data-name="'+name+'"]').click()
   assert.equal(await f.locator('[aria-pressed=true].city').count(),3)
   assert(await f.locator('#chaser').isVisible())
  }
  await p.selectOption('.jump','theme')
  assert.equal(await f.locator('body').evaluate(e=>/[←-⇿]/u.test(e.innerText)),false)
  await f.locator('input[type=range]').press('Home')
  assert.match(await f.locator('#unit').innerText(),/2,40/)
  await p.selectOption('.jump','faq')
  await hit(f.locator('.faq-item summary').first())
  assert.equal(await f.locator('details[open]').count(),1)
  await p.selectOption('.jump','apply')
  assert(await f.locator('.note').isVisible())
  assert(await f.locator('body').evaluate(e=>e.scrollWidth<=e.ownerDocument.defaultView.innerWidth))
  await hit(p.locator('[title="Sve verzije"]'))
 }
 await hit(p.getByText('Usporedi dvije'))
 for(const i of [0,1])await hit(p.locator('.tile').nth(i))
 await p.selectOption('.jump','schedule')
 for(const i of [0,1])await p.frameLocator('iframe').nth(i).locator('.agenda').waitFor()
 assert.deepEqual(errors,[])
 console.log(width,'OK')
 await p.close()
}
await browser.close()})().catch(err=>{console.error(err);process.exit(1)})
