const $=s=>document.querySelector(s)
const quiet=matchMedia('(prefers-reduced-motion: reduce)')
const atlas=$('.atlas'),pane=$('.pane')
let step=0,running=true
const towns=['Zagrebu','Osijeku','Rijeci','Zadru','Splitu','Dubrovniku']
function euro(value){return (value/100).toFixed(2).replace('.',',')+' €'}
function showPrices(){
 const item=goods[step%goods.length],online=Math.floor(step/goods.length)%2
 const prices=item[online+1]
 const low=prices.indexOf(Math.min(...prices)),high=prices.indexOf(Math.max(...prices))
 tags.forEach((tag,i)=>{
  tag.querySelector('b').textContent=euro(prices[i])
  tag.classList.toggle('active',i===low)
 })
 $('.product').textContent=item[0]
 $('.mode').textContent=online?'Web trgovina':'U trgovini'
 $('#discovery').textContent='U '+towns[low]+' '+euro(prices[high]-prices[low])+' manje nego u '+towns[high]+'.'
 if(!quiet.matches)atlas.querySelectorAll('.panel,.tag b').forEach(el=>el.animate([{opacity:.32},{opacity:1}],{duration:570}))
}
showPrices()
new IntersectionObserver(([entry])=>running=entry.isIntersecting).observe(atlas)
setInterval(()=>{if(!document.hidden&&running&&!quiet.matches){step++;showPrices()}},4900)
function reveal(){
 const top=pane.getBoundingClientRect().top
 pane.style.setProperty('--fog',quiet.matches?0:Math.min(1,Math.max(0,(top/innerHeight-.40)/.53)))
}
addEventListener('scroll',reveal,{passive:true})
addEventListener('resize',reveal)
quiet.addEventListener('change',reveal)
reveal()
const ideas=['Kako bi izgledala inflacija iz perspektive tvoje studentske košarice?','Je li proizvod na akciji jeftiniji nego prije mjesec dana?','Može li chatbot uz svaki odgovor pokazati redak iz izvornog cjenika?','Koliko košta isti doručak u šest hrvatskih gradova?','Kako spojiti iste artikle kad ih trgovci drukčije nazivaju?','Isplati li se zbog jeftinije košarice potegnuti do druge trgovine?','Što je jeftinije u web trgovini nego na polici?','Koji je sastojak najviše promijenio cijenu tvoje omiljene večere?','Kada je cijena skočila i koliko je trebalo da se vrati?','Kako iz tisuća CSV datoteka prepoznati grešku u cijeni?']
let index=0
function idea(){
 $('#counter').textContent=(index+1)+' od '+ideas.length
 $('#idea').textContent=ideas[index]
 if(!quiet.matches)$('#idea').animate([{opacity:0,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:300})
}
idea()
$('#shuffle').onclick=()=>{index=(index+1)%ideas.length;idea()}
const chat=$('.messages')
for(const [q,a] of QUESTIONDATA){
 const button=document.createElement('button')
 button.textContent=q
 button.onclick=()=>{
 const ask=document.createElement('p'),answer=document.createElement('p')
 ask.textContent=q;ask.className='mine';answer.innerHTML=a
 chat.append(ask,answer)
 chat.scrollTop=chat.scrollHeight
 if(!quiet.matches)answer.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:350})
 }
 $('.chips').append(button)
}
function toggle(on){$('header').classList.toggle('open',on);$('.menu').setAttribute('aria-expanded',on);$('.menu').textContent=on?'×':'☰'}
$('.menu').onclick=()=>toggle(!$('header').classList.contains('open'))
$('nav').onclick=()=>toggle(false)
addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)})
const size=$('select')
function syncTeam(){
 const team=$('#team')
 team.hidden=size.selectedIndex===0
 team.querySelector('input').required=!team.hidden
}
size.onchange=syncTeam
const cv=$('#sparks'),ctx=cv.getContext('2d')
let w,h,dots=[],last=0,frame,prev=scrollY,lag=0,mx=0,my=0,until=0
function seed(){
 w=cv.width=innerWidth;h=cv.height=innerHeight
 dots=Array.from({length:Math.min(700,Math.round(w*h/2100))},()=>({x:Math.random()*w,y:Math.random()*h,v:Math.random()*.55+.08,t:Math.random()*6}))
}
function draw(ms){
 if(!quiet.matches&&!document.hidden)frame=requestAnimationFrame(draw)
 if(ms&&ms-last<32)return
 const dt=Math.max(0,Math.min(2,(ms-last)/16.67));last=ms
 lag=Math.min(h,Math.max(-h,lag+scrollY-prev))*.84;prev=scrollY
 ctx.clearRect(0,0,w,h)
 for(const d of dots){
 const f=ms<until?.048:0
 const dx=dt*(.24*Math.sin(d.t+ms*.001)+(mx-d.x)*f),dy=dt*(-d.v+(my-d.y)*f)
 d.x=(d.x+dx+w)%w;d.y=(d.y+dy+h)%h
 const y=d.y-lag*d.v
 ctx.strokeStyle='rgba(187,255,90,'+d.v*.74+')'
 ctx.beginPath();ctx.moveTo(d.x,y);ctx.lineTo(d.x-1-dx*.45,y+1+d.v*3-dy*.45+lag*.03);ctx.stroke()
 }
}
function restart(){cancelAnimationFrame(frame);last=0;draw(0)}
addEventListener('resize',()=>{seed();restart()})
addEventListener('pointerdown',e=>{mx=e.clientX;my=e.clientY;until=performance.now()+165},{passive:true})
document.addEventListener('visibilitychange',restart)
quiet.addEventListener('change',restart)
seed();restart()
