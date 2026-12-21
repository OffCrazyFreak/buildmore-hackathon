// Marks each scroller with the edges that hide content, so its mask fades only those.
;(()=>{
 const scrollers=document.querySelectorAll('#panels section,#videoWall .screen,#videoWall .menu,#tourLinks')
 // The fade is the largest space step, but at most a quarter of the scroller, so short panels keep their text.
 function fadeSize(scroller){
  const rem=parseFloat(getComputedStyle(document.documentElement).fontSize)
  return Math.min(parseFloat(getComputedStyle(scroller).getPropertyValue('--space-2xl'))*rem,scroller.clientHeight/4)
 }
 function update(scroller){
  scroller.style.setProperty('--fade-size',fadeSize(scroller)+'px')
  const header=scroller.querySelector(':scope>nav')
  if(header)scroller.style.setProperty('--fade-offset',header.offsetHeight+'px')
  // A mask clips focus rings and shadows to the box, so only a scroller that overflows gets one.
  scroller.classList.toggle('edge-fade',scroller.scrollHeight>scroller.clientHeight+1)
  scroller.classList.toggle('fade-top',scroller.scrollTop>1)
  scroller.classList.toggle('fade-bottom',scroller.scrollTop+scroller.clientHeight<scroller.scrollHeight-1)
 }
 for(const scroller of scrollers){
  const refresh=()=>update(scroller)
  scroller.addEventListener('scroll',refresh,{passive:true})
  // Content changes scrollability without resizing the scroller: open FAQ answers, menu rows, a new tab.
  const sizes=new ResizeObserver(refresh)
  function watch(){
   sizes.disconnect()
   sizes.observe(scroller)
   for(const child of scroller.children)sizes.observe(child)
  }
  watch()
  new MutationObserver(()=>{watch();refresh()}).observe(scroller,{childList:true})
  refresh()
 }
})()
