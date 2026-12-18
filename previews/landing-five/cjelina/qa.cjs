const {chromium}=require('/home/jj/.t3/runtime/versions/0.1.16/node_modules/playwright-core');
(async()=>{const browser=await chromium.launch({executablePath:'/home/jj/.t3/tools/chrome-headless-shell/linux64/158.0.8127.88/chrome-headless-shell',args:['--no-sandbox']});
const errors=new Set()
for(const n of process.argv.slice(2)){
await Promise.all([375,1440].map(async width=>{
const p=await browser.newPage({viewport:{width,height:width===1440?900:812},hasTouch:width===375,reducedMotion:'reduce'})
p.on('pageerror',e=>errors.add(n+' '+e.message))
p.on('request',r=>{if(/^https?:/.test(r.url()))errors.add('remote '+r.url().slice(0,100))})
await p.context().setOffline(true)
await p.goto('file://'+process.cwd()+'/'+n+'/index.html')
await p.evaluate(()=>Promise.all([document.fonts.ready,window.cityReady]))
await p.waitForTimeout(300)
for(const part of ['home','about','theme','schedule','partners','faq','apply']){
const status=await p.evaluate(part=>{
 if(typeof window.buildMoreTour==='function'){window.buildMoreTour(part);return true}
 if(part==='home')return true
 const elem=document.querySelector('[data-tour="'+part+'"]')
 if(!elem)return false
 elem.scrollIntoView({block:'start',behavior:'instant'})
 return true
},part)
if(!status)errors.add(n+' missing '+part)
await p.waitForTimeout(170)
const sw=await p.evaluate(()=>document.documentElement.scrollWidth)
if(sw>width+1)errors.add(n+' overflow '+width+' '+part+' '+sw)
await p.screenshot({path:'shots/'+n+'-'+width+'-'+part+'.jpg',quality:86})
}
await p.close()
}))
console.log(n,[...errors])
}
await browser.close()})().catch(err=>{console.error(err);process.exit(1)})
