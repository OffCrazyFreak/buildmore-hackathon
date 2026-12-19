function setupLandmark(sendVideo){
 const pin=get('#landmark')
 let pointer=null,half=0,tracking=null
 function hide(){
  tracking=null
  pin.classList.remove('raised')
 }
 function clear(){
  pointer=null
  hide()
 }
 function visible(){
  return pointer&&pos===3&&!locked&&target===3
 }
 function coords(view){
  if(!visible())return null
  const follow=tracking&&performance.now()<tracking.until?tracking.id:null
  return {x:2*(pointer.x-view.left)/view.width-1,y:1-2*(pointer.y-view.top)/view.height,
   dx:18/view.width,dy:18/view.height,follow}
 }
 function show(hit,view){
  if(!hit||!visible())return hide()
  const x=view.left+hit.x*view.width,y=view.top+hit.y*view.height
  if(x<0||x>innerWidth||y<0||y>innerHeight)return hide()
  if(tracking?.id!==hit.id)tracking={id:hit.id,x:pointer.x,y:pointer.y,until:performance.now()+2200}
  if(pin.textContent!==hit.name){
   // Switching straight to another building keeps the label raised, so replay its rise.
   const swap=pin.classList.contains('raised')&&!reduced.matches
   pin.textContent=hit.name
   half=pin.offsetWidth/2+8
   if(swap)pin.animate([{opacity:0,translate:'0 0'},{opacity:1,translate:'0 -2vh'}],{duration:260,easing:'cubic-bezier(.2,.85,.25,1)'})
  }
  const center=Math.max(half,Math.min(innerWidth-half,x))
  pin.style.setProperty('--offset',x-center+'px')
  pin.style.left=center+'px'
  pin.style.top=y+'px'
  pin.classList.add('raised')
 }
 function videoFrame(video,time){
  if(!playingOrbit||!visible()||!video.videoWidth)return
  const portrait=matchMedia('(max-aspect-ratio:1/1)').matches
  const scale=Math.max(innerWidth/video.videoWidth,innerHeight/video.videoHeight)
  const width=video.videoWidth*scale,height=video.videoHeight*scale
  const view={width,height,left:(innerWidth-width)*(portrait?.5:.315),top:(innerHeight-height)*(portrait?.29:.48)}
  sendVideo({args:[1,1,0,0,video.videoWidth<=800,orbitAngle(time)],w:video.videoWidth,h:video.videoHeight,
   video:true,pointer:coords(view),view})
 }
 function trackCity(event){
  if(event.target.closest('button,a,header,summary,input,textarea,select'))return clear()
  pointer={x:event.clientX,y:event.clientY}
  if(tracking&&Math.hypot(tracking.x-pointer.x,tracking.y-pointer.y)>4)tracking=null
  if(!visible())return
  if(playingOrbit){
   const video=get('#orbit')
   videoFrame(video,video.currentTime)
  }else if(reduced.matches)window.fly(1,1,0,0,mobile,angle)
 }
 addEventListener('pointermove',trackCity,{capture:true,passive:true})
 // A click or tap names the building too, which touch screens need because they have no hover.
 addEventListener('pointerdown',trackCity,{capture:true,passive:true})
 // A finger lifts off right after a tap, so only a mouse leaving the page hides the name.
 document.documentElement.addEventListener('pointerleave',event=>{if(event.pointerType!=='touch')clear()})
 addEventListener('blur',clear)
 return {coords,show,hide,videoFrame}
}
