const {chromium}=require('/home/jj/.t3/runtime/versions/0.1.16/node_modules/playwright-core');
(async()=>{const browser=await chromium.launch({executablePath:'/home/jj/.t3/tools/chrome-headless-shell/linux64/158.0.8127.88/chrome-headless-shell',args:['--no-sandbox','--enable-unsafe-webgpu','--use-angle=vulkan','--enable-features=Vulkan','--disable-vulkan-surface','--ignore-gpu-blocklist']});
const assert=require('node:assert/strict')
for(const width of [1440,375]){
 const page=await browser.newPage({viewport:{width,height:width===375?812:900},hasTouch:width===375,reducedMotion:'reduce'})
 const errors=[]
 page.on('pageerror',err=>{errors.push(err.message);console.log(err.message)})
 const base='http://127.0.0.1:8743/'
 await page.goto(base+'tema/')
 await page.waitForFunction(()=>pos===1&&ctx)
 assert.equal(await page.locator('#mapVariants,.market-chains,.market-count').count(),0)
 assert.ok(await page.evaluate(()=>{
  const title=getComputedStyle(get('#prices h1'))
  const ideas=getComputedStyle(get('#ideas h2'))
  const copy=get('#prices')
  const rect=copy.getBoundingClientRect()
  if(!copy.contains(document.elementFromPoint(rect.left+10,rect.top+12)))return false
  if(document.elementFromPoint(rect.left+10,rect.top-30)!==get('#sky'))return false
  return title.textShadow===ideas.textShadow&&title.fontFamily===ideas.fontFamily&&
   title.color===ideas.color&&copy.scrollWidth<=copy.clientWidth
 }))
 const before=await page.evaluate(()=>logoSurface.toDataURL())
 await page.evaluate(()=>{
  const marker=emberLogos[0]
  pointerMap.x=mapX+marker.dx*mapScale
  pointerMap.y=mapY+marker.dy*mapScale
  draw(1)
 })
 assert.ok(await page.evaluate(data=>logoSurface.toDataURL()===data,before))
 const markers=await page.evaluate(()=>emberLogos.map(m=>[m.city,m.names.length,m.size]))
 assert.equal(await page.locator('#emberBrands').evaluate(el=>getComputedStyle(el).opacity),'1')
 assert.equal(markers.length,18)
 assert.ok(await page.evaluate(()=>{
  const copy=get('#prices').getBoundingClientRect()
  return emberLogos.every((m,i)=>{
   const x=mapX+m.dx*mapScale,y=mapY+m.dy*mapScale
   const clear=x+m.size<=copy.left||x-m.size>=copy.right||y+m.size*.75<=copy.top||y-m.size*.75>=copy.bottom
   return clear&&emberLogos.slice(0,i).every(other=>
    Math.abs(other.dx-m.dx)*mapScale>m.size*1.7||Math.abs(other.dy-m.dy)*mapScale>m.size*1.15)
  })
 }))
 assert.ok(markers.every(m=>m[1]===3&&m[2]>0))
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width)
 await page.screenshot({path:'/tmp/iskre'+width+'.jpg',quality:94})
 console.log(width,'Iskre OK')
 assert.deepEqual(errors,[])
 await page.close()
}
await browser.close()})().catch(err=>{console.error(err);process.exit(1)})
