const {chromium}=require('/home/jj/.t3/runtime/versions/0.1.16/node_modules/playwright-core');
(async()=>{const browser=await chromium.launch({executablePath:'/home/jj/.t3/tools/chrome-headless-shell/linux64/158.0.8127.88/chrome-headless-shell',args:['--no-sandbox']});
const assert=require('node:assert/strict')
const url='http://127.0.0.1:8743/'
const p=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'})
p.setDefaultTimeout(12000)
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
await p.goto(url)
const ids=await p.evaluate(()=>data.map(d=>d.dir))
for(const id of ids){
 await p.goto(url+'#'+id+'/home')
 await p.waitForFunction(()=>stage.firstChild?.ready)
 for(const key of ['about','theme','schedule','partners','faq','apply','home']){
  await p.selectOption('.jump',key)
  await p.waitForTimeout(100)
  const [hash,ok]=await p.evaluate(key=>{
   const f=stage.firstChild,w=f.contentWindow
   const el=f.contentDocument.querySelector('[data-tour="'+key+'"]')
   return [location.hash,key==='home'?w.scrollY<2:el&&el.getBoundingClientRect().top<w.innerHeight&&el.getBoundingClientRect().bottom>0]
  },key)
  if(hash!=='#'+id+'/'+key||!ok)errors.push([id,key,hash,ok])
 }
 console.log(id,errors.length)
}
console.log(errors)
assert.deepEqual(errors,[])
await browser.close()})().catch(err=>{console.error(err);process.exit(1)})
