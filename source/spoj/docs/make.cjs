// Prints the legal documents to PDF next to their HTML sources.
const {chromium}=require('playwright-core');
const path=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--no-sandbox']})
 const page=await browser.newPage()
 for(const [source,target] of [['pravilnik','BuildMore-pravilnik'],['privatnost','BuildMore-privatnost'],['ocjenjivanje','BuildMore-ocjenjivanje']]){
  await page.goto('file://'+path.resolve(__dirname,source+'.html'))
  await page.pdf({path:path.resolve(__dirname,target+'.pdf'),format:'A4',printBackground:true,preferCSSPageSize:true})
 }
 await browser.close()
})()
