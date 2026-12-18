const get=s=>document.querySelector(s),ctx=get('#sky').getContext('2d',{willReadFrequently:true})
const clamp=x=>Math.min(1,Math.max(0,x))
function ease(t){t=clamp(t);return t*t*(3-2*t)}
const mix=(a,b,t)=>a+(b-a)*t
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let finished=-1000,width,height,mobile,pixels=[],target=0,pos=0,frame,locked=false
const coast=outline.slice()
for(const list of [coast,shops])for(let i=list.length-1;i>0;i--){
 const j=Math.floor(Math.random()*(i+1))
 ;[list[i],list[j]]=[list[j],list[i]]
}
const paths=Array.from({length:Math.max(coast.length,4200)},()=>[Math.random()-.5,Math.random()-.5,Math.random()*.24])
let direction=0,fill=0,angle=0,lastOrbit=0
function title(){
 ctx.fillStyle='#ddfff4'
 ctx.shadowColor='#44efbd52';ctx.shadowBlur=42
 ctx.fillText('BuildMore',width/2,height*.47)
 ctx.shadowBlur=0
}
function prepare(){
 width=innerWidth;height=innerHeight
 mobile=matchMedia('(max-width:800px),(max-aspect-ratio:1/1)').matches
 const ratio=Math.min(2,devicePixelRatio)
 ctx.canvas.width=width*ratio;ctx.canvas.height=height*ratio
 ctx.scale(ratio,ratio)
 ctx.textBaseline='middle';ctx.textAlign='center'
 ctx.font='100px Flight'
 ctx.font=Math.min(width*88/ctx.measureText('BuildMore').width,height*.52)+'px Flight'
 title()
 const w=ctx.canvas.width,data=ctx.getImageData(0,0,w,ctx.canvas.height).data
 pixels=[]
 const step=Math.max(1,Math.floor(w/520))
 for(let x=0;x<w;x+=step)for(let y=0;y<ctx.canvas.height;y+=step)
 if(data[4*(y*w+x)+3]>170)pixels.push([x/ratio,y/ratio])
 draw(pos)
}
function dot(x,y,r){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()}
function map(p){
 ctx.clearRect(0,0,width,height)
 const t=ease(p),zoom=ease((p-1.06)/.43)
 const scale=Math.min(width*(mobile?.94:.50)/546,height*(mobile?.43:.8)/535)
 const [zx,zy]=cities.at(-1),k=scale*Math.pow(55,zoom)
 const cx=mix(width*(mobile?.5:.277),width*.5,zoom)-zx*zoom*k
 const cy=mix(height*(mobile?.265:.47),height*.5,zoom)-zy*zoom*k
 ctx.fillStyle='#b8ffef'
 ctx.globalAlpha=.34
 for(let i=1;i<470;i++)dot(width*(i*.61803%1),height*(i*i*.02461%1),i%5*.26)
 ctx.globalAlpha=1-ease(p*4)
 if(p<.25)title()
 if(p<=0)return
 ctx.globalAlpha=ease(p*5)
 const n=paths.length
 for(let i=0;i<n;i++){
  const [x,y]=pixels[Math.floor(i*pixels.length/n)]||[0,0]
  const [a,b]=coast[Math.floor(i*coast.length/n)]
  const [dx,dy,delay]=paths[i],u=ease((p-delay)/.76),arc=4*u*(1-u)
  ctx.fillRect(mix(x,cx+a*k,u)+dx*width*.55*arc,mix(y,cy+b*k,u)+dy*height*.8*arc,mobile?1:1.55,mobile?1:1.55)
 }
 ctx.globalAlpha=1
 ctx.fillStyle='#ffc27e'
 for(let i=0;i<shops.length*fill*t;i++){
  const [x,y]=shops[i]
  dot(cx+x*k,cy+y*k,Math.min(3,scale*.85+.33+zoom))
 }
 if(p<=1)return
 ctx.globalAlpha=ease((p-1)/.12)
 const x=cx+zx*k,y=cy+zy*k
 ctx.strokeStyle='#e7fffc';ctx.beginPath();ctx.arc(x,y,10+zoom*25,0,7);ctx.stroke()
 ctx.font='bold '+(mobile?12:17)+'px system-ui';ctx.fillText('Zagreb',x-24,y-25)
 ctx.globalAlpha=1
}
function show(s,opacity){
 const el=get(s)
 el.style.opacity=opacity
 el.inert=opacity<.95
 el.style.pointerEvents=el.inert||el.tagName==='CANVAS'?'none':'auto'
}
function draw(p){
 pos=p
 show("#hero",1-ease(p*3))
 const rise=ease((p-1.27)/.29),orbit=ease((p-1.46)/.51),side=ease((p-1.79)/.21)
 const close=ease(p-2),door=ease((p-3)/.78),inside=ease((p-3.685)/.088)
 show('#sky',1-rise)
 if(p<1.56){ctx.save();map(p);ctx.restore()}
 show('#prices',ease((p-.61)/.39)*(1-ease((p-1.22)/.12)))
 show('#world',rise*(1-inside))
 show('#credit',rise*(1-close))
 if(p>1.27&&p<3.82){
  const shift=side*(1-ease((p-3)/.41))
  const radius=mix(125,mix(mobile?46:30,36,close),shift)
  get('#world').style.maskImage='radial-gradient(ellipse '+(mobile?radius*1.8:radius)+'% '+(mobile?radius*.54:radius*1.65)+'% at '+(mobile?50:50-23*shift)+'% '+(mobile?50-33*shift:48)+'%, black 25%,#000c 48%,#0004 72%,transparent 100%)'
  window.fly(orbit,shift,close,door,mobile,angle)
 }
 show('#ideas',side*(1-ease((p-2)*3)))
 show('#pins',ease((p-2.85)/.15)*(1-ease((p-3)*6)))
 show('#plan',ease((p-2.6)/.4)*(1-ease((p-3)*4)))
 show('#room',inside)
 get('.laptop').style.transform='translateX(-50%) scale('+(.14+.86*ease((p-3.69)/.31))+')'
}
function visit(i){
 if(i===target)return
 cancelAnimationFrame(frame)
 const start=performance.now(),from=pos
 direction=Math.sign(i-target)
 target=i
 if(i>=4){
  document.querySelectorAll('article').forEach((el,j)=>el.hidden=j!==i-4)
  document.querySelectorAll('nav button').forEach((el,j)=>el.classList.toggle('active',j===i-4))
  get('.screen').scrollTop=0
 }
 const duration=reduced.matches||Math.abs(i-from)>1.01||Math.min(i,from)>=4?0:[1500,4900,2300,3400][Math.floor(Math.min(i,from))]*Math.abs(i-from)
 const initial=fill
 locked=!!duration
 function tick(now){
  const t=duration?clamp((now-start)/duration):1
  fill=i===0?initial*(1-t):i===1&&from<1&&!reduced.matches?0:mix(initial,1,ease(t*6))
  draw(mix(from,i,t))
  if(t<1)frame=requestAnimationFrame(tick)
  else {
   locked=false
   if(duration)finished=performance.now()
   if(i===1&&fill<1){
    function populate(time){
     fill=ease((time-now)/1550)
     draw(1)
     if(fill<1)frame=requestAnimationFrame(populate)
    }
    frame=requestAnimationFrame(populate)
   }
   if(i===2&&!reduced.matches){
    lastOrbit=performance.now()
    frame=requestAnimationFrame(circle)
   }
  }
 }
 if(duration)frame=requestAnimationFrame(tick);else tick(start)
}
function circle(now){
 if(now-lastOrbit>=40&&!document.hidden){
  angle=(angle+Math.min(now-lastOrbit,120)*.00014)%(Math.PI*2)
  lastOrbit=now
  window.fly(1,1,0,0,mobile,angle)
 }
 frame=requestAnimationFrame(circle)
}
function go(i){
 if(i<0||i>6)return
 window.scrollTo(0,i*innerHeight)
 visit(i)
}
function advance(dir){
 if((!locked||dir===-direction) && (dir<0||target<4))go(target>=4?3:target+dir)
}
function inner(el,dy){
 const pane=el.closest('.screen,section')
 return pane&&(dy<0?pane.scrollTop>1:pane.scrollHeight-pane.scrollTop-pane.clientHeight>2)
}
let last=-500,amount=0,used=false
addEventListener('wheel',e=>{
 if(e.ctrlKey||!e.deltaY)return
 const now=e.timeStamp
 if(now-last>150||Math.sign(amount)!==Math.sign(e.deltaY)){used=false;amount=0}
 last=now
 if(inner(e.target,e.deltaY)&&!locked){used=true;return}
 e.preventDefault()
 if(used||((locked||(now-finished<140&&target!==1))&&direction===Math.sign(e.deltaY))){used=true;return}
 amount+=e.deltaY*(e.deltaMode?35:1)
 if(Math.abs(amount)>=5){used=true;advance(Math.sign(amount))}
},{passive:false})
let touch
addEventListener('touchstart',e=>{
 touch=e.touches.length===1?{y:e.touches[0].clientY,native:null}:null
},{passive:true})
addEventListener('touchmove',e=>{
 if(e.touches.length!==1)return
 if(touch){
  const dy=touch.y-e.touches[0].clientY
  if(touch.native===null)touch.native=!locked&&inner(e.target,dy)
  if(touch.native)return
 }
 e.preventDefault()
},{passive:false})
addEventListener('touchend',e=>{
 if(!touch||touch.native)return
 const dy=touch.y-e.changedTouches[0].clientY
 if(Math.abs(dy)>32)advance(Math.sign(dy))
 touch=null
})
addEventListener('keydown',e=>{
 if(e.target.closest('input,button,textarea,select,summary,a'))return
 const dir=({ArrowDown:1,PageDown:1,' ':1,PageUp:-1,ArrowUp:-1})[e.key]
 if(!dir)return
 e.preventDefault()
 if(!e.repeat)advance(dir)
})
document.querySelectorAll('nav button').forEach((button,j)=>button.onclick=()=>go(4+j))
addEventListener('scroll',()=>visit(Math.min(6,Math.floor((scrollY+.5)/innerHeight))))
addEventListener('resize',()=>{prepare();go(target)})
prepare()
document.fonts.load('100px Flight').then(prepare)
