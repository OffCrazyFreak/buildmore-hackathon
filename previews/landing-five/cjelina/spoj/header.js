function setupHeader(){
 const header=get('#tourHeader')
 const toggle=get('#menuToggle')
 const panel=get('#tourLinks')
 const links=header.querySelectorAll('[data-stop]')
 const compact=matchMedia('(max-width:760px)')
 function menu(open){
  if(open)header.setAttribute('data-motion','')
  toggle.setAttribute('aria-expanded',String(open))
  panel.inert=!open&&header.hasAttribute('data-compact')
 }
 toggle.onclick=()=>menu(toggle.getAttribute('aria-expanded')!=='true')
 for(const button of links){
  button.onclick=()=>{
   if(compact.matches&&button!==links[0])toggle.focus({preventScroll:true})
   menu(false)
   go(Number(button.dataset.stop))
  }
 }
 function layout(){
  const collapsed=compact.matches||header.hasAttribute('data-home')
  if(collapsed!==header.hasAttribute('data-compact'))header.removeAttribute('data-motion')
  header.toggleAttribute('data-compact',collapsed)
  menu(false)
 }
 compact.addEventListener('change',layout)
 header.addEventListener('focusout',event=>{
  if(event.relatedTarget&&!header.contains(event.relatedTarget))menu(false)
 })
 window.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&toggle.getAttribute('aria-expanded')==='true'){
   menu(false)
   toggle.focus({preventScroll:true})
  }
 })
 document.addEventListener('click',event=>{
  if(!header.contains(event.target)&&toggle.getAttribute('aria-expanded')==='true'){
   event.preventDefault()
   menu(false)
  }
 },true)
 return function updateHeader(stop){
  header.toggleAttribute('data-home',stop===0)
  layout()
  const active=stop===2?1:stop
  for(const button of links){
   if(active===Number(button.dataset.stop))button.setAttribute('aria-current','location')
   else button.removeAttribute('aria-current')
  }
 }
}
