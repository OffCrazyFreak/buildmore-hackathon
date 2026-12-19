const {chromium}=require('/home/jj/.t3/runtime/versions/0.1.16/node_modules/playwright-core');
(async()=>{const browser=await chromium.launch({executablePath:'/home/jj/.t3/tools/chrome-headless-shell/linux64/158.0.8127.88/chrome-headless-shell',args:['--no-sandbox','--enable-unsafe-webgpu','--use-angle=vulkan','--enable-features=Vulkan','--disable-vulkan-surface','--ignore-gpu-blocklist']});
const assert=require('node:assert/strict')
const page=await browser.newPage({viewport:{width:1280,height:800}})
const errors=[]
page.on('pageerror',err=>errors.push(err.message))
await page.goto('http://127.0.0.1:8743/spoj/')
await page.evaluate(()=>window.cityReady)
async function travel(selector,end){
 const result=await page.evaluate(async({selector,end})=>{
  const start=performance.now(),from=pos,seen=new Set(),shown=new Set()
  document.querySelector(selector).click()
  while(locked&&performance.now()-start<6000){
   await new Promise(requestAnimationFrame)
   if(pos<4&&Math.abs(pos-Math.round(pos))<.13)seen.add(Math.round(pos))
   for(const [index,id] of ['hero','prices','ideas','plan','room'].entries()){
    if(+document.getElementById(id).style.opacity>.01)shown.add(index===4?4+wallIndex:index)
   }
  }
  return {from,seen:[...seen],shown:[...shown],pos,elapsed:Math.round(performance.now()-start)}
 },{selector,end})
 console.log(result)
 const distance=Math.abs(end-result.from)
 assert.equal(result.pos,end)
 for(const stop of result.shown)assert.ok(stop===result.from||stop===end)
 for(let stop=Math.min(end,result.from)+1;stop<Math.min(4,Math.max(end,result.from));stop++)assert.ok(result.seen.includes(stop))
 assert.ok(Math.abs(result.elapsed-distance*750)<200)
}
await page.click('#menuToggle')
await travel('[data-stop="5"]',5)
await travel('#tourArrows button:last-child',6)
await travel('#videoWall nav button:first-child',4)
await travel('.brand',0)
await page.click('#menuToggle')
await page.click('[data-stop="5"]')
await page.waitForFunction(()=>pos>1.2)
await page.mouse.wheel(0,-120)
await page.waitForFunction(()=>!locked)
assert.equal(await page.evaluate(()=>pos),1)
assert.deepEqual(errors,[])
console.log('Reverse during navigation ok')
await browser.close()})().catch(err=>{console.error(err);process.exit(1)})
