const {chromium}=require('/home/jj/.t3/runtime/versions/0.1.16/node_modules/playwright-core');
(async()=>{const browser=await chromium.launch({executablePath:'/home/jj/.t3/tools/chrome-headless-shell/linux64/158.0.8127.88/chrome-headless-shell',args:['--no-sandbox','--enable-unsafe-webgpu','--use-angle=vulkan','--enable-features=Vulkan','--disable-vulkan-surface','--ignore-gpu-blocklist']});
const {spawn}=require('node:child_process'),{once}=require('node:events')
const width=+process.argv[2],height=+process.argv[3],fps=30,lead=40,frames=1350
const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'})
p.on('pageerror',console.error)
await p.goto('file://'+process.cwd()+'/spoj/index.html')
await p.waitForTimeout(3000)
const encoder=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-i','-','-pix_fmt','yuv420p','-c:v','libvpx-vp9','-threads','4','-row-mt','1','-deadline','realtime','-cpu-used','6','-g','60','-b:v',width>600?'4900k':'2600k','-maxrate',width>600?'6200k':'3600k','-bufsize',width>600?'9200k':'4800k','spoj/orbit-'+width+'.webm'],{stdio:['pipe','ignore','inherit']})
for(let i=-lead;i<frames;i++){
 const jpeg=await p.evaluate(([i,n])=>{
  const u=Math.min(1,1+i/40)
  window.fly(ease(u),ease((u-.25)/.75),0,0,mobile,Math.max(0,i)*2*Math.PI/n)
  return get('#world').toDataURL('image/jpeg',.95).split(',')[1]
 },[i,frames])
 if(!encoder.stdin.write(Buffer.from(jpeg,'base64')))await once(encoder.stdin,'drain')
 if(!(i%300))console.log(width,i)
}
encoder.stdin.end()
const [status]=await once(encoder,'exit')
if(status!==0)throw Error('ffmpeg failed')
await browser.close()})().catch(err=>{console.error(err);process.exit(1)})
