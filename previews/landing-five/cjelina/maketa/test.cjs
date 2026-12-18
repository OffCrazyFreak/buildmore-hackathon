const {chromium}=require('/home/jj/.t3/runtime/versions/0.1.16/node_modules/playwright-core');
(async()=>{const browser=await chromium.launch({executablePath:'/home/jj/.t3/tools/chrome-headless-shell/linux64/158.0.8127.88/chrome-headless-shell',args:['--no-sandbox']});
const assert=require('node:assert/strict')
const url='http://127.0.0.1:8743/'
for(const width of [375,1440]){
 const mobile=width===375
 const p=await browser.newPage({viewport:{width,height:mobile?812:950},hasTouch:mobile,reducedMotion:'reduce'})
 const errors=[]
 p.setDefaultTimeout(12000)
 p.on('pageerror',e=>errors.push(e.message))
 const hit=async l=>mobile?l.tap():l.click()
 await p.goto(url)
 await hit(p.locator('.tile').first())
 const f=p.frameLocator('article iframe')
 await p.selectOption('.jump','schedule')
 for(const n of ['jutro','ponoc','atlas']){
  await f.locator('.fer-world.live').waitFor()
  await f.locator('.fer-stage').scrollIntoViewIfNeeded()
  const pin=f.locator('.fer-pin').first()
  const left=()=>pin.evaluate(el=>el.style.left)
  const before=await left()
  const act=async k=>{await hit(f.locator('[data-view='+k+']'));await p.waitForTimeout(200)}
  await act('right')
  assert.notEqual(before,await left())
  await act('top')
  await act('plus')
  await act('home')
  await act('large')
  await f.locator('.fer-world dialog[open]').waitFor()
  await act('left')
  await act('large')
  await f.locator('.fer-world dialog[open]').waitFor({state:'hidden'})
  assert(await f.locator('body').evaluate(e=>e.scrollWidth<=e.ownerDocument.defaultView.innerWidth))
  assert.equal(await f.locator('.agenda dl:visible').count(),3)
  console.log(n,width,errors)
  assert.deepEqual(errors,[])
  if(n!=='atlas'){
   await hit(p.locator('[title="Sljedeća verzija"]'))
   await p.waitForFunction(n=>document.querySelector('iframe').contentWindow.location.pathname.includes(n),n==='jutro'?'ponoc':'atlas')
  }
 }
 await p.close()
}
await browser.close()})().catch(err=>{console.error(err);process.exit(1)})
