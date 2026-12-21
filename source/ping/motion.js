;(()=>{
 const cart=document.getElementById('cart')
 const mini=cart.cloneNode(true)
 mini.id='chaser'
 mini.hidden=true
 document.body.append(mini)
 const fine=matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)')
 const reduce=matchMedia('(prefers-reduced-motion:reduce)')
 const up=document.getElementById('up')
 let x=0,y=0,tx=0,ty=0,frame=0,direction=1,ready=false
 function follow(){
  frame=0
  if(mini.hidden)return
  const dx=tx-x,dy=ty-y
  if(Math.abs(dx)>3)direction=dx<0?-1:1
  x+=dx*.13
  y+=dy*.13
  mini.style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%) scaleX('+direction+') rotate('+Math.max(-18,Math.min(18,dy*.16))+'deg)'
  if(Math.hypot(dx,dy)>1)frame=requestAnimationFrame(follow)
 }
 function update(){
  document.body.classList.toggle('scrolled',scrollY>45)
  up.hidden=scrollY<innerHeight*.65
  mini.hidden=!fine.matches||!ready||scrollY<=10
  cart.style.opacity=mini.hidden?1:0
  if(!mini.hidden&&!frame)frame=requestAnimationFrame(follow)
 }
 addEventListener('pointermove',e=>{
  if(!fine.matches)return
  tx=e.clientX-36;ty=e.clientY-32
  if(!ready){x=innerWidth/2;y=180;ready=true}
  if(scrollY<=10)cart.style.transform='perspective(800px) rotateY('+((tx/innerWidth-.5)*43)+'deg) rotate('+((tx/innerWidth-.5)*17)+'deg)'
  update()
 },{passive:true})
 document.addEventListener('pointerleave',()=>{ready=false;update()})
 addEventListener('scroll',update,{passive:true})
 fine.addEventListener('change',update)
 update()
 if(reduce.matches)return
 const reveal=new IntersectionObserver(entries=>{
  for(const entry of entries){
   if(!entry.isIntersecting)continue
   const el=entry.target
   reveal.unobserve(el)
   el.animate([{opacity:.1,transform:'translateY(17px) scale(.97)'},{opacity:1,transform:'none'}],{duration:480,easing:'cubic-bezier(.15,.82,.22,1)'})
   for(const line of el.querySelectorAll('svg [pathLength]'))line.animate([{strokeDasharray:'0 1'},{strokeDasharray:'1 1'}],{duration:900})
  }
 },{threshold:.05})
 document.querySelectorAll('.route article,.agenda>div,.faq-item,.plot,.sponsor,.pass').forEach(el=>reveal.observe(el))
 const star=document.createElement('span');star.textContent='✦';star.ariaHidden='true'
 addEventListener('pointerdown',e=>{
  if(!star)return
  for(let i=0;i<7;i++){
   const sparkle=star.cloneNode(true)
   sparkle.style.cssText='position:fixed;pointer-events:none;width:17px;z-index:60;left:'+e.clientX+'px;top:'+e.clientY+'px;color:var(--accent)'
   document.body.append(sparkle)
   sparkle.animate([{opacity:1,transform:'scale(.5)'},{opacity:0,transform:'translate('+Math.sin(i*6.28/7)*65+'px,'+Math.cos(i*6.28/7)*65+'px) rotate(90deg)'}],{duration:570,easing:'ease-out'}).onfinish=()=>sparkle.remove()
  }
 },{passive:true})
})()
