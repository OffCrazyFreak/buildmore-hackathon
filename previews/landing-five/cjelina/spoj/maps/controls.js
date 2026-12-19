function setupMaps(){
 if(!mapStyle)return
 const panel=get('#prices')
 const picker=document.createElement('div')
 picker.id='mapPicker'
 picker.setAttribute('role','group')
 picker.setAttribute('aria-label','Izvedba karte')
 document.querySelector('main').append(picker)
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
 function choose(key){
  mapStyle=key
  document.documentElement.dataset.map=key
  for(const button of picker.children)button.setAttribute('aria-pressed',String(button.dataset.style===key))
  chains.hidden=key!=='lanci'
  count.hidden=key==='iskre'
  selectChain('')
  if(ctx)startAtlas()
 }
 for(const [key,name] of Object.entries(styles)){
  const button=document.createElement('button')
  button.textContent=button.title=name
  button.dataset.number='0'+(picker.childElementCount+1)
  button.dataset.style=key
  button.onclick=()=>{
   const url=new URL(location.href)
   url.searchParams.set('karta',key)
   history.replaceState(null,'',url)
   choose(key)
  }
  picker.append(button)
 }
 choose(mapStyle)
 window.addEventListener('pointermove',event=>{
  pointerMap.x=event.clientX;pointerMap.y=event.clientY
 })
}
