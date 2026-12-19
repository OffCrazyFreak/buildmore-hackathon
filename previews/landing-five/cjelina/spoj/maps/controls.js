function setupMaps(){
 if(!mapStyle)return
 const panel=get('#prices')
 document.documentElement.dataset.map=mapStyle
 const count=document.createElement('div')
 count.className='market-count'
 count.setAttribute('aria-live','polite')
 const chains=document.createElement('div')
 chains.className='market-chains'
 panel.append(chains,count)
 function updateCount(){
  const number=region.pins.filter(pin=>!selectedChain||pin[2]===selectedChain).length
  count.textContent=mapStyle==='reljef'?'Viši stupci označavaju više trgovina':(selectedChain||'Svi lanci')+' · '+number.toLocaleString('hr-HR')+' lokacija'
 }
 function selectChain(id){
  selectedChain=id
  for(const button of chains.children)button.setAttribute('aria-pressed',String(button.dataset.chain===id))
  updateCount()
  atlas=null
  if(ctx){positionAtlas();draw(pos)}
 }
 for(const id of ['','studenac','konzum','tommy','lidl','spar']){
  const button=document.createElement('button')
  button.dataset.chain=id
  button.title=id||'Svi lanci'
  if(id){
   const image=new Image()
   image.src=region.logos[id]
   image.alt=id
   button.append(image)
  }else button.textContent='Svi'
  button.onclick=()=>selectChain(id)
  chains.append(button)
 }
 chains.hidden=mapStyle!=='lanci'
 count.hidden=mapStyle==='iskre'
 selectChain('')
 window.addEventListener('pointermove',event=>{
  pointerMap.x=event.clientX;pointerMap.y=event.clientY
 })
}
