function setupMaps(){
 const panel=get('#prices')
 const picker=document.createElement('nav')
 picker.id='mapVariants'
 picker.setAttribute('aria-label','Izvedba karte')
 document.body.append(picker)
 const styles=[null,...routes.maps]
 styles.forEach((style,index)=>{
  const button=document.createElement('button')
  button.textContent=index+1
  button.setAttribute('aria-label',(index+1)+'. '+(style||'Izvorna karta'))
  button.onclick=()=>{
   if(locked||style===mapStyle)return
   mapStyle=style
   syncAddress(1)
   updateStyle()
   startAtlas()
  }
  picker.append(button)
 })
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
  if(ctx){
   if(mapStyle)positionAtlas()
   else layoutRegion()
   draw(pos)
  }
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
 function updateStyle(){
  if(mapStyle)document.documentElement.dataset.map=mapStyle
  else delete document.documentElement.dataset.map
  styles.forEach((style,i)=>picker.children[i].setAttribute('aria-pressed',String(style===mapStyle)))
  chains.hidden=mapStyle!=='lanci'
  count.hidden=!mapStyle||mapStyle==='iskre'
  selectChain('')
 }
 updateStyle()
 window.addEventListener('pointermove',event=>{
  pointerMap.x=event.clientX;pointerMap.y=event.clientY
 })
}
