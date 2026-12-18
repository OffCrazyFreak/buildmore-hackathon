function enableTap(){
 const interactive='a,button,input,textarea,select,summary,label,form,[contenteditable],#tourHeader,#videoWall'
 let press
 window.addEventListener('pointerdown',event=>{
  press=!document.querySelector('#menuToggle[aria-expanded=true]')&&event.isPrimary&&event.button===0&&!locked&&!event.target.closest(interactive)
   ?{x:event.clientX,y:event.clientY,section:target}:null
 },true)
 window.addEventListener('pointermove',event=>{
  if(press&&Math.hypot(event.clientX-press.x,event.clientY-press.y)>10)press=null
 },true)
 window.addEventListener('pointercancel',()=>{press=null})
 window.addEventListener('click',event=>{
  const origin=press
  press=null
  if(!origin||origin.section!==target||target>=4||locked||event.defaultPrevented)return
  if(event.button||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return
  if(event.target.closest(interactive)||!getSelection().isCollapsed)return
  go(target+1)
 })
}
