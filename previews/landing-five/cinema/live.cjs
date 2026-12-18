const {chromium}=require('/home/jj/.t3/runtime/versions/0.1.16/node_modules/playwright-core');
(async()=>{const browser=await chromium.launch({executablePath:'/home/jj/.t3/tools/chrome-headless-shell/linux64/158.0.8127.88/chrome-headless-shell',args:['--no-sandbox']});
const errors=[]
for(const width of [375,1440]){
const p=await browser.newPage({viewport:{width,height:width===375?812:900},hasTouch:true})
p.on('pageerror',e=>errors.push(e.message))
await p.goto('file://'+process.cwd()+'/BuildMore.html')
for(let i=0;i<3;i++){
 await p.locator('button').nth(i).click()
 await p.waitForTimeout(300)
 const f=p.frames()[1]
 await f.waitForSelector('#field')
 const name=await f.evaluate(()=>document.body.className)
 const delta=await f.evaluate(async()=>{let tops=[];for(let i=0;i<6;i++){await new Promise(r=>requestAnimationFrame(r));tops.push(document.querySelector("h1").getBoundingClientRect().top)}return Math.max(...tops)-Math.min(...tops)});console.log(name,"shift",delta)
 await f.evaluate(()=>document.documentElement.style.scrollBehavior='auto')
 for(const id of ['tema','faq','prijava']){
 if(width===375&&id!=="prijava")await f.locator("header button").click()
 const a=f.locator('a[href="#'+id+'"]').first()
 await a.click({timeout:2600})
 await f.waitForFunction(id=>location.hash==="#"+id,id,{timeout:3500}); await p.waitForTimeout(220)
 const check=await f.evaluate(id=>[location.hash,document.querySelector('#'+id).getBoundingClientRect().top,windowModel.style.getPropertyValue('--fog')],id)
 if(check[0]!=='#'+id||check[1]>innerHeightFor(width)||id==='tema'&&Number(check[2])>.25)errors.push([width,name,id,check])
 if(id==='faq'){
 await f.locator('#faq summary').first().click()
 if(!await f.locator('#faq details').first().evaluate(d=>d.open))errors.push(name+' faq')
 }
 }
 await f.locator('select').selectOption('3')
 if(!await f.locator('#team').isVisible())errors.push(name+' team')
 await p.touchscreen.tap(155,404)
 const hit=await f.evaluate(()=>pointer.down)
 await p.mouse.move(275,462)
 await p.mouse.down()
 const down=await f.evaluate(()=>pointer.down)
 await p.mouse.up()
 console.log(width,name,hit,down)
}
await p.close()}
console.log(errors)
await browser.close()})()
function innerHeightFor(width){return width===375?756:844}
