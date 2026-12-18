const {chromium}=require('/home/jj/.t3/runtime/versions/0.1.16/node_modules/playwright-core');
(async()=>{const browser=await chromium.launch({executablePath:'/home/jj/.t3/tools/chrome-headless-shell/linux64/158.0.8127.88/chrome-headless-shell',args:['--no-sandbox','--enable-unsafe-webgpu','--use-angle=vulkan','--enable-features=Vulkan','--disable-vulkan-surface','--ignore-gpu-blocklist']});
const assert=require('node:assert/strict')
for(const width of [375,1440]){
 const page=await browser.newPage({viewport:{width,height:width===375?812:900}})
 await page.addInitScript(()=>{
  window.framesDrawn=[]
  const proto=CanvasRenderingContext2D.prototype
  const {fillRect,lineTo}=proto
  proto.fillRect=function(...args){
   if(this.canvas.id==='field')framesDrawn.push({count:0,edge:0,time:performance.now()})
   return fillRect.apply(this,args)
  }
  proto.lineTo=function(x,y){
   if(this.canvas.id==='field'){
    const frame=framesDrawn.at(-1)
    frame.count++
    if(y<innerHeight*.07||y>innerHeight*.93)frame.edge++
   }
   return lineTo.call(this,x,y)
  }
 })
 await page.goto('http://127.0.0.1:8743/spoj/')
 await page.waitForFunction(()=>framesDrawn.length>1)
 await page.waitForTimeout(3450)
 const frames=await page.evaluate(()=>framesDrawn)
 const samples=[0,200,800,1800,3250].map(t=>frames.find(f=>f.time-frames[0].time>=t))
 console.log(width,samples)
 assert.equal(samples[0].count,0)
 assert.equal(samples[1].edge,0)
 for(let i=1;i<samples.length;i++)assert.ok(samples[i].count>samples[i-1].count)
 await page.close()
}
await browser.close()})().catch(err=>{console.error(err);process.exit(1)})
