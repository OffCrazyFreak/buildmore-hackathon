const header=document.querySelector('header'),menu=header.querySelector('button')
function toggle(on){header.classList.toggle('open',on);menu.setAttribute('aria-expanded',on);menu.textContent=on?'×':'☰'}
menu.onclick=()=>toggle(!header.classList.contains('open'))
header.querySelector('nav').onclick=()=>toggle(false)
addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)})
const chapters=[document.querySelector('.hero'),...document.querySelectorAll('section')]
const photos=[...document.querySelectorAll('.frames img')],pc=document.querySelector('.computer')
let marks=[],target=0,pos=0,frameId=0,prev=0,landscape=null
function measure(){
 marks=chapters.map((el,i)=>i?el.offsetTop+Math.min(el.offsetHeight*.38,innerHeight*.45)-innerHeight*.5:0)
 read()
}
function read(){
 header.classList.toggle('scrolled',scrollY>38)
 const i=Math.max(0,marks.findLastIndex(y=>y<=scrollY))
 target=i+Math.min(1,Math.max(0,(scrollY-marks[i])/(marks[i+1]-marks[i]||Infinity)))
 if(!frameId)frameId=requestAnimationFrame(draw)
}
function draw(t){
 frameId=0
 const dt=Math.max(0,Math.min(80,t-prev));prev=t
 pos=reduced.matches||Math.abs(pos-target)>.85||Math.abs(pos-target)<.001?target:pos+(target-pos)*(1-Math.exp(-dt/78))
 photos.forEach((im,i)=>{
 const distance=Math.abs(Math.min(3,pos)-i)
 im.style.opacity=Math.max(0,1-distance)
 im.style.transform='scale('+(1+.09*distance)+')'
 })
 if(pc){
 const k=Math.min(3,pos)
 pc.style.transform='translate(-50%,-55%) rotateX('+(-15+4*k)+'deg) rotateY('+(-27+20*k)+'deg) rotateZ('+(5-4*k)+'deg)'
 pc.classList.toggle('coding',k>1.45)
 }
 if(landscape)landscape(pos)
 if(pos!==target)frameId=requestAnimationFrame(draw)
}
new ResizeObserver(measure).observe(document.querySelector('main'))
addEventListener('scroll',read,{passive:true})
addEventListener('resize',measure)
measure()
