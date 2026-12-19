const {chromium}=require('/home/jj/.t3/runtime/versions/0.1.16/node_modules/playwright-core');
const assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({executablePath:'/home/jj/.t3/tools/chrome-headless-shell/linux64/158.0.8127.88/chrome-headless-shell',args:['--no-sandbox','--enable-unsafe-webgpu','--use-angle=vulkan','--enable-features=Vulkan','--disable-vulkan-surface','--ignore-gpu-blocklist']})
for(const width of [1440,375]){
 const page=await browser.newPage({viewport:{width,height:width>800?900:812},hasTouch:width<800,reducedMotion:'reduce'})
 const errors=[]
 page.on('pageerror',error=>errors.push(error.message))
 await page.goto('http://127.0.0.1:8743/ideje/')
 await page.waitForFunction(()=>pos===2&&!locked)
 const info=page.locator('.idea-info')
 const open=page.locator('.idea-note:popover-open[data-placed]')
 const press=index=>width<800?info.nth(index).tap():info.nth(index).click()
 assert.equal(await info.count(),6)
 assert.ok(await page.evaluate(()=>[...document.querySelectorAll('#ideas li>span')].every(span=>!span.textContent.trim().endsWith('.'))))
 const columns=await page.evaluate(()=>new Set([...document.querySelectorAll('#ideas li')].map(li=>Math.round(li.getBoundingClientRect().left))).size)
 assert.equal(columns,2)
 await press(0)
 await open.waitFor()
 const placed=await page.evaluate(()=>{
  const note=document.querySelector('.idea-note:popover-open').getBoundingClientRect()
  const button=document.querySelector('.idea-info').getBoundingClientRect()
  return note.left>=0&&note.right<=innerWidth&&note.top>=0&&note.bottom<=innerHeight&&Math.abs(note.top-button.bottom)<20
 })
 assert.ok(placed,'note sits by its button at '+width)
 await page.screenshot({path:require('node:os').tmpdir()+'/ideas-'+width+'.jpg',quality:85})
 await page.mouse.click(10,width>800?450:150)
 assert.equal(await open.count(),0)
 await press(3)
 await open.waitFor()
 assert.equal(await open.getAttribute('id'),'idea4')
 await page.evaluate(()=>go(3))
 await page.waitForFunction(()=>!document.querySelector('.idea-note:popover-open'))
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width)
 assert.deepEqual(errors,[])
 console.log(width,'ideas ok')
 await page.close()
}
await browser.close()})().catch(err=>{console.error(err);process.exit(1)})
