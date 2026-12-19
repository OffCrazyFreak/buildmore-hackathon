const {chromium}=require('/home/jj/.t3/runtime/versions/0.1.16/node_modules/playwright-core');
const assert=require('node:assert/strict');
const os=require('node:os');
(async()=>{const browser=await chromium.launch({executablePath:'/home/jj/.t3/tools/chrome-headless-shell/linux64/158.0.8127.88/chrome-headless-shell',args:['--no-sandbox','--enable-unsafe-webgpu','--use-angle=vulkan','--enable-features=Vulkan','--disable-vulkan-surface','--ignore-gpu-blocklist']})
for(const width of [1440,375]){
 const page=await browser.newPage({viewport:{width,height:width>800?900:812},hasTouch:width<800,reducedMotion:'reduce'})
 const errors=[]
 page.on('pageerror',error=>errors.push(error.message))
 await page.goto('http://127.0.0.1:8743/prijava/')
 await page.waitForFunction(()=>pos===4&&!locked)
 const shot=name=>page.screenshot({path:os.tmpdir()+'/form-'+name+'-'+width+'.jpg',quality:82})
 const next=page.locator('.controls .cta')
 const press=locator=>width<800?locator.tap():locator.click()
 // step 1 blocks until the required fields are filled
 await press(next)
 assert.equal(await page.locator('#step').textContent(),'01 / 03')
 await page.fill('[name=ime]','Ana Horvat')
 await page.fill('[name=email]','ana@example.com')
 // faculty matches abbreviations and full names
 const faculty=page.locator('[name=faks]')
 for(const [typed,expected] of [['fer','FER'],['algeb','Algebra'],['elektrotehnike i rač','FER'],['tvz','TVZ'],['rit','RIT'],['pmf','PMF'],['sveucilište sj','UNIN']]){
  await faculty.fill(typed)
  const options=await page.locator('#facultyList li').allTextContents()
  assert.ok(options.some(text=>text.startsWith(expected)),typed+' -> '+options.join('|'))
 }
 await faculty.fill('fer')
 await shot('combo')
 await page.locator('#facultyList li').first().dispatchEvent('pointerdown')
 assert.match(await faculty.inputValue(),/^FER · Fakultet elektrotehnike/)
 assert.equal(await page.locator('#facultyList').isHidden(),true)
 await press(next)
 assert.equal(await page.locator('#step').textContent(),'02 / 03')
 // team name appears with the identical-name note only for teams
 assert.equal(await page.locator('#team').isHidden(),true)
 await press(page.locator('.chip:has([value=tim])'))
 assert.equal(await page.locator('#team').isVisible(),true)
 assert.match(await page.locator('#team .hint').textContent(),/identičan naziv tima/)
 await press(next)
 assert.equal(await page.locator('#step').textContent(),'02 / 03')
 await page.fill('[name=tim]','Zeleni Bugovi')
 const options=await page.locator('[name=fer] option').allTextContents()
 assert.deepEqual(options,['Ne planiram raditi na FER-u','Samo petak','Samo subota','Petak i subota'])
 await page.selectOption('[name=fer]','oba')
 await shot('weekend')
 await press(next)
 // motivation and both consents are required
 await press(next)
 assert.equal(await page.locator('#step').textContent(),'03 / 03')
 await page.fill('[name=ideja]','Želim isprobati agente na cijenama.')
 const boxes=page.locator('.check input')
 assert.equal(await boxes.count(),2)
 await press(boxes.first())
 await press(next)
 assert.equal(await page.locator('#step').textContent(),'03 / 03')
 await press(boxes.nth(1))
 const box=await boxes.first().evaluate(el=>{const s=getComputedStyle(el);return [s.appearance,s.backgroundColor]})
 assert.equal(box[0],'none')
 await shot('consent')
 await press(next)
 assert.equal(await page.locator('#ticket').textContent(),'Ana Horvat · Zeleni Bugovi · FER, Zagreb')
 // documents open as PDFs from the bottom of the wall
 const links=await page.locator('#wallDocs a').evaluateAll(a=>a.map(x=>[x.textContent,x.getAttribute('href'),x.target]))
 assert.deepEqual(links,[['Pravilnik','BuildMore-pravilnik-nacrt.pdf','_blank'],['Privatnost','BuildMore-privatnost-nacrt.pdf','_blank']])
 for(const [,href] of links){
  const response=await page.request.get('http://127.0.0.1:8743/spoj/'+href)
  assert.equal(response.status(),200)
  assert.match(response.headers()['content-type'],/pdf/)
 }
 const geometry=await page.evaluate(()=>{
  const docs=document.querySelector('#wallDocs').getBoundingClientRect()
  const wall=document.querySelector('#videoWall').getBoundingClientRect()
  const brand=document.querySelector('#wallBrand').getBoundingClientRect()
  const screen=document.querySelector('#videoWall .screen').getBoundingClientRect()
  return {centred:Math.abs((docs.left+docs.right)/2-(innerWidth>800?(brand.left+brand.right)/2:(wall.left+wall.right)/2)),insideWall:docs.bottom<=wall.bottom&&docs.top>=wall.top,overlapsForm:docs.left<screen.right&&docs.right>screen.left&&docs.top<screen.bottom&&docs.bottom>screen.top,width:document.documentElement.scrollWidth}
 })
 assert.ok(geometry.centred<2,'docs centred '+geometry.centred)
 assert.ok(geometry.insideWall)
 assert.equal(geometry.width,width)
 assert.deepEqual(errors,[])
 console.log(width,'form ok',JSON.stringify(geometry))
 await page.close()
}
await browser.close()})().catch(err=>{console.error(err);process.exit(1)})
