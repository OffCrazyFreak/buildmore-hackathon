const {chromium}=require('/home/jj/.t3/runtime/versions/0.1.16/node_modules/playwright-core');
(async()=>{const browser=await chromium.launch({executablePath:'/home/jj/.t3/tools/chrome-headless-shell/linux64/158.0.8127.88/chrome-headless-shell',args:['--no-sandbox','--enable-unsafe-webgpu','--use-angle=vulkan','--enable-features=Vulkan','--disable-vulkan-surface','--ignore-gpu-blocklist']});
const assert=require('node:assert/strict')
const p=await browser.newPage({viewport:{width:1280,height:800},reducedMotion:'reduce'})
p.on('pageerror',console.error)
await p.goto('file://'+process.cwd()+'/spoj/index.html')
await p.evaluate(()=>window.cityReady)
for(const width of [375,1280]){
 await p.setViewportSize({width,height:800})
 await p.evaluate(()=>prepare())
 for(const position of [3.1,3.29,3.45,3.57,3.71,4]){
  const same=await p.evaluate(position=>{
   function view(rotation){
    angle=rotation
    draw(position)
    return get('#world').toDataURL()
   }
   const first=view(0)
   return first.length>10000&&first===view(4.5)
  },position)
  assert.ok(same,'Camera depends on earlier orbit at '+position+' on '+width)
 }
 console.log(width,'entrance ok')
}
for(const pos of [3.29,3.45,3.57,3.71,4]){
 await p.evaluate(i=>draw(i),pos)
 await p.waitForTimeout(80)
 await p.screenshot({path:'/tmp/spoj'+pos+'.jpg'})
 console.log(pos)
}
await browser.close()})().catch(err=>{console.error(err);process.exit(1)})
