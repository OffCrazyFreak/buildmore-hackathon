const {chromium}=require('/home/jj/.t3/runtime/versions/0.1.16/node_modules/playwright-core');
(async()=>{const browser=await chromium.launch({executablePath:'/home/jj/.t3/tools/chrome-headless-shell/linux64/158.0.8127.88/chrome-headless-shell',args:['--no-sandbox','--enable-unsafe-webgpu','--use-angle=vulkan','--enable-features=Vulkan','--disable-vulkan-surface','--ignore-gpu-blocklist']});
const assert=require('node:assert/strict')
const p=await browser.newPage({viewport:{width:1280,height:800},reducedMotion:'reduce'})
const errors=[]
p.on('pageerror',err=>errors.push(err.message))
await p.addInitScript(()=>{
 const gl=WebGL2RenderingContext.prototype,draw=gl.drawElementsInstanced
 gl.drawElementsInstanced=function(...args){
  if(window.visibleGroups)visibleGroups.push(args[4])
  return draw.apply(this,args)
 }
})
await p.goto('file://'+process.cwd()+'/spoj/index.html')
await p.waitForTimeout(3000)
// The largest instanced batch contains the campus. Check the same batch across both former cutoffs.
const samples=[]
for(const pos of [1.39,2,2.2,2.26,2.3,2.8,3,3.55,3.71,4]){
 const groups=await p.evaluate(i=>{window.visibleGroups=[];draw(i);return visibleGroups.sort((a,b)=>b-a).slice(0,12)},pos)
 samples.push(groups)
}
const campus=samples.at(-1)[0]
assert(campus>0)
for(const groups of samples)assert(groups.includes(campus))
assert.deepEqual(errors,[])
console.log('Full campus in all',samples.length,'views')
await browser.close()})().catch(err=>{console.error(err);process.exit(1)})
