const {chromium}=require('/home/jj/.t3/runtime/versions/0.1.16/node_modules/playwright-core');
(async()=>{const browser=await chromium.launch({executablePath:'/home/jj/.t3/tools/chrome-headless-shell/linux64/158.0.8127.88/chrome-headless-shell',args:['--no-sandbox','--enable-unsafe-webgpu','--use-angle=vulkan','--enable-features=Vulkan','--disable-vulkan-surface','--ignore-gpu-blocklist']});
const assert=require('node:assert/strict')
const page=await browser.newPage({reducedMotion:'reduce'})
await page.goto('http://127.0.0.1:8743/')
await page.evaluate(()=>window.cityReady)
await page.waitForFunction(()=>layers[0][3].width>0)
for(const [width,height] of [[320,568],[375,812],[386,844],[430,932],[768,1024],[1440,900]]){
 await page.setViewportSize({width,height})
 await page.waitForFunction(()=>width===innerWidth&&height===innerHeight)
 for(const [index,id] of ['prices','ideas','plan'].entries()){
  await page.evaluate(stop=>go(stop),index+1)
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))
  const hit=await page.locator('#'+id).evaluate(section=>{
   const rect=section.getBoundingClientRect()
   const target=document.elementFromPoint(rect.left+10,rect.top+12)
   const above=rect.left>60?document.elementFromPoint(rect.left-30,rect.top+12):document.elementFromPoint(rect.left+10,rect.top-30)
   const link=section.querySelector('a')
   const box=link?.getBoundingClientRect()
   return {
    surface:target.closest('section')?.id||target.id,
    above:above.id,
    scrollable:section.scrollHeight>section.clientHeight+1,
    linkWorks:!box||box.top>=rect.bottom||document.elementFromPoint(box.left+4,box.top+4).closest('a')===link
   }
  })
  assert.equal(hit.surface,id,id+' copy takes the pointer at '+width)
  assert.equal(hit.above,index===0?'sky':'world',id+' map above at '+width)
  assert.ok(hit.linkWorks)
 }
 const result=await page.evaluate(()=>{
  const panels=Array.from(document.querySelectorAll('.scene-panel'))
  const styles=panels.map((panel,index)=>{
   go(index+1)
   const style=getComputedStyle(panel,'::before')
   const rect=panel.getBoundingClientRect()
   return {
    blur:style.backdropFilter,
    opacity:style.opacity,
    gap:Math.round(get('#tourArrows button').getBoundingClientRect().top-rect.bottom),
    bottom:Math.round(rect.bottom-parseFloat(style.bottom))
   }
  })
  go(1)
  const bottom=mobile?get('#prices').getBoundingClientRect().top:height
  const fits=outline.every(([x,y])=>{
   const px=mapX+x*mapScale,py=mapY+y*mapScale
   return px>=0&&px<=width&&py>=0&&py<=bottom
  })
  return {styles,fits,width:document.documentElement.scrollWidth}
 })
 assert.equal(result.styles.length,3)
 for(const style of result.styles){
  assert.match(style.blur,/blur\(3px\)/)
  assert.equal(style.opacity,'1')
  if(width<800){
   assert.equal(style.gap,14)
   assert.equal(style.bottom,height)
  }
 }
 assert.ok(result.fits,'Croatia outline at '+width)
 assert.equal(result.width,width)
 console.log(width,'ok')
}
await browser.close()})().catch(err=>{console.error(err);process.exit(1)})
