const {chromium}=require('/home/jj/.t3/runtime/versions/0.1.16/node_modules/playwright-core');
(async()=>{const browser=await chromium.launch({executablePath:'/home/jj/.t3/tools/chrome-headless-shell/linux64/158.0.8127.88/chrome-headless-shell',args:['--no-sandbox']});
const assert=require('node:assert/strict')
await Promise.all(['ideje/BuildMore','izbor/BuildMore','ideje/Tri'].map(async(name,i)=>{
const p=await browser.newPage({viewport:{width:i?375:1440,height:812}})
p.setDefaultTimeout(4500)
p.on('pageerror',console.error)
await p.goto('file://'+process.cwd()+'/'+name+'.html')
await p.locator('.tile').first().click()
const list=p.locator('select')
const count=await list.locator('option').count()
for(const [label,index] of [['Prethodna verzija',count-1],['Sljedeća verzija',0],['Sljedeća verzija',1]]){
await p.getByRole('button',{name:label}).click()
assert.equal(await list.inputValue(),String(index))
assert.equal(await p.locator('iframe').getAttribute('title'),await list.locator('option').nth(index).textContent())
}
await list.selectOption('2')
await p.frameLocator('iframe').locator('h1').waitFor()
const box=await p.locator('section').boundingBox()
assert(box.x>=0&&box.y+box.height<=812)
await p.getByRole('button',{name:'Sve verzije'}).click()
await p.locator('#pair').click()
for(const j of [0,1])await p.locator('.tile').nth(j).click()
assert.equal(await p.locator('iframe').count(),2)
console.log(name,count,box)
await p.close()
}))
await browser.close()})().catch(e=>{console.error(e);process.exit(1)})
