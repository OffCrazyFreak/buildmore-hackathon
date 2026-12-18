all('.times button').forEach((button,j)=>button.onclick=()=>{
 all('.times button').forEach((b,i)=>b.setAttribute('aria-pressed',j===i))
 all('article').forEach((article,i)=>article.hidden=i!==j)
})
const up=$('#up'),parts=all('[data-tour]'),motion=matchMedia('(prefers-reduced-motion: reduce)')
up.onclick=()=>scrollTo(0,0)
const colors=['var(--accent)','var(--pink)','var(--gold)','var(--mint)']
const symbols=['✦','✳','✦','✳','{ }','✦','</>','✦','✳','✦']
const spots=[[10,20],[83,18],[9,36],[88,34],[15,49],[24,27],[77,63],[89,76],[19,79],[65,84]]
spots.forEach(([x,y],i)=>{
 const s=document.createElement('span')
 s.className='confetti'
 s.ariaHidden='true'
 s.textContent=symbols[i]
 s.style.cssText='left:'+x+'%;top:'+y+'%;--tilt:'+(i%2?17:-17)+'deg;color:'+colors[i%4]
 $('.hero').append(s)
})
function spray(x,y,count){
 if(motion.matches)return
 for(let i=0;i<count;i++){
  const el=document.createElement('span'),a=i*2.4+Math.random(),r=35+Math.random()*69
  el.className='spark'
  el.ariaHidden='true'
  el.textContent='✦'
  el.style.cssText='left:'+x+'px;top:'+y+'px;color:'+colors[i%4]+';font-size:'+(14+Math.random()*20)+'px'
  document.body.append(el)
  el.animate([{opacity:1},{translate:Math.cos(a)*r+'px '+Math.sin(a)*r+'px',rotate:'125deg',opacity:0}],{duration:680,easing:'ease-out'}).onfinish=()=>el.remove()
 }
}
addEventListener('pointerdown',e=>spray(e.clientX,e.clientY,12),{passive:true})
addEventListener('pointermove',e=>{
 if(motion.matches||scrollY>innerHeight)return
 $('#eyes').setAttribute('transform','translate('+((e.clientX/innerWidth-.5)*18)+' '+((e.clientY/innerHeight-.5)*15)+')')
})
let previous=0
function onScroll(){
 up.inert=scrollY<innerHeight*.6
 for(const part of parts){
  const box=part.getBoundingClientRect()
  part.classList.toggle('active',box.top<=innerHeight/2&&box.bottom>innerHeight/2)
 }
 if(Math.abs(scrollY-previous)>65){
  previous=scrollY
  spray(Math.random()<.5?22:innerWidth-22,Math.random()*innerHeight,2)
 }
}
addEventListener('scroll',onScroll,{passive:true})
onScroll()
