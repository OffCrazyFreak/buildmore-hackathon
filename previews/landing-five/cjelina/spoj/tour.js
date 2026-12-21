const get=s=>document.querySelector(s)
let ctx
const clamp=x=>Math.min(1,Math.max(0,x))
function ease(t){t=clamp(t);return t*t*(3-2*t)}
const mix=(a,b,t)=>a+(b-a)*t
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let finished=-1000,width,height,mobile,pixels=[],target=0,pos=0,frame,locked=false
// Each spark leaves a letter of the title and lands at a random point of the Earth on the goal screen.
const paths=Array.from({length:4200},()=>{
 const turn=Math.random()*Math.PI*2,reach=Math.sqrt(Math.random())
 return [Math.random()-.5,Math.random()-.5,Math.random()*.24,Math.cos(turn)*reach,Math.sin(turn)*reach]
})
let seed=1127
for(let i=region.pins.length-1;i>0;i--){
 seed=seed*16807%2147483647
 const j=seed%(i+1)
 ;[region.pins[i],region.pins[j]]=[region.pins[j],region.pins[i]]
}
let direction=0,angle=0,lastOrbit=0
function prepare(){
 ctx??=get('#sky').getContext('2d')
 width=innerWidth;height=innerHeight
 mobile=matchMedia('(max-width:800px),(max-aspect-ratio:1/1)').matches
 const ratio=Math.min(2,devicePixelRatio)
 ctx.canvas.width=width*ratio;ctx.canvas.height=height*ratio
 ctx.scale(ratio,ratio)
 const mask=document.createElement('canvas')
 const density=Math.min(1,600/width)
 mask.width=Math.ceil(width*density)
 mask.height=Math.ceil(height*density)
 const brush=mask.getContext('2d',{willReadFrequently:true})
 brush.scale(density,density)
 brush.textAlign='center'
 brush.textBaseline='middle'
 const heading=get('#hero h1')
 brush.font=getComputedStyle(heading).fontSize+' Flight'
 brush.fillStyle='#f5fff0'
 for(const letter of heading.querySelectorAll('.letter')){
  const bounds=letter.getBoundingClientRect()
  brush.fillText(letter.textContent,bounds.x+bounds.width/2,bounds.y+bounds.height/2)
 }
 const w=brush.canvas.width,data=brush.getImageData(0,0,w,brush.canvas.height).data
 pixels=[]
 const step=Math.max(1,Math.floor(w/520))
 for(let x=0;x<w;x+=step)for(let y=0;y<brush.canvas.height;y+=step)
 if(data[4*(y*w+x)+3]>170)pixels.push([x/density,y/density])
 layoutRegion()
 positionAtlas()
 draw(pos)
}
function sparksToEarth(q){
 ctx.clearRect(0,0,width,height)
 ctx.globalAlpha=ease(q*5)*(1-ease((q-.8)/.2))
 if(!ctx.globalAlpha||!pixels.length)return
 const disc=earthDisc(),n=paths.length,size=mobile?1:1.55
 ctx.fillStyle='#b6ff92'
 for(let i=0;i<n;i++){
  const [x,y]=pixels[Math.floor(i*pixels.length/n)]
  const [dx,dy,delay,ox,oy]=paths[i],u=ease((q-delay)/.76),arc=4*u*(1-u)
  ctx.fillRect(mix(x,disc.x+ox*disc.radius,u)+dx*width*.55*arc,mix(y,disc.y+oy*disc.radius,u)+dy*height*.8*arc,size,size)
 }
 ctx.globalAlpha=1
}
function map(p,flight){
 ctx.clearRect(0,0,width,height)
 const passing=flight&&!flight.has(2)
 const zoom=passing?ease((p-.76)/.61):ease((p-1)/.35)
 // One map unit spans 862 metres at FER. Match the first overhead frame.
 const targetScale=height*862/(2*2750*Math.tan(19*Math.PI/180))
 drawAtlas(p,zoom,targetScale)
}
function show(s,opacity){
 const el=get(s)
 if(el.tagName==='SECTION')el.parentElement.style.setProperty('--reveal-copy',opacity)
 el.style.opacity=opacity
 el.inert=opacity<.95
 if(el.tagName==='CANVAS'||el.tagName==='SECTION')return
 el.style.pointerEvents=el.inert?'none':'auto'
}
const panelObserver=new ResizeObserver(entries=>{
 for(const {target:panel} of entries){
  panel.toggleAttribute('data-scrollable',panel.scrollHeight>panel.clientHeight+1)
 }
})
for(const panel of document.querySelectorAll('.scene-panel>section'))panelObserver.observe(panel)
const cityLabel=startCity()
const updateArrows=setupArrows()
const updateHeader=setupHeader()
const updateCredit=setupCredit()
const drawEarth=setupEarth()
let orbitAt=null
window.useRecordedFlight=onFrame=>{orbitAt??=prepareOrbit(onFrame)}
let playingOrbit=false
const forwardMs=2000
const navigationMs=750
const wallTabMs=250
const entrance=31/51
// Stop 1 is the goal over the Earth; from Tema on, the scene runs on its own position p, one behind the stops.
function draw(q,flight=null){
 pos=q
 const p=Math.max(0,q-1)
 show("#hero",1-ease(q*4))
 window.setSparks(1-ease(q/.74))
 show('#goal',flight&&!flight.has(1)?0:ease((q-.45)/.55)*(1-ease((q-1)/.3)))
 drawEarth(q)
 const rise=ease((p-1.31)/.08)
 const passingCity=flight&&!flight.has(3)
 const passingCampus=flight&&!flight.has(4)
 const orbit=passingCity?ease((p-1.31)/1.22):ease((p-1.34)/.66)
 const side=passingCity?(passingCampus?0:ease((p-1.4)/1.6)):ease((p-1.50)/.50)
 const approach=passingCity?1.32:2
 const close=ease((p-approach)/((passingCampus?3.46:3)-approach))
 const descent=passingCampus?2.45:3
 const door=ease((p-descent)/(3+entrance-descent))
 const step=(p-3-entrance)/(1-entrance)
 show('#sky',p>0?1-rise:q>0&&q<1?1:0)
 if(ctx&&q>0&&q<1){ctx.save();sparksToEarth(q);ctx.restore()}
 if(ctx&&p>0&&p<1.39){ctx.save();map(p,flight);ctx.restore()}
 const mapOpacity=flight&&!flight.has(2)?0:ease((p-.61)/.39)*(1-ease((p-1)/.09))
 show('#prices',mapOpacity)
 logoSurface.hidden=p<=0||p>=1.39
 playingOrbit=orbitAt?.(passingCity?0:p)??false
 show('#world',rise>0&&!playingOrbit?1:0)
 updateCredit(ease((p-.45)/.45)*(1-door))
 if(p>1.31&&!playingOrbit){
  const shift=side*(1-door)
  window.fly(orbit,shift,close,door,mobile,angle*orbit,step)
 }
 const ideas=passingCity?0:side*(1-ease((p-2)*3))
 show('#ideas',ideas)
 show('#pins',passingCampus?0:ease((p-2.85)/.15)*(1-ease((p-3)*6)))
 const agenda=passingCampus?0:ease((p-2.6)/.4)*(1-ease((p-3)*4))
 show('#plan',agenda)
 window.setWallSparks(step>0)
 show('#room',ease(step/.09))

}
const wallPages=[...document.querySelectorAll('#videoWall article')]
const wallTabs=[...document.querySelectorAll('#videoWall nav button')]
let wallIndex=-1
function drawWallPage(position,offset=0){
 const index=Math.max(0,Math.round(position)-5)
 if(index!==wallIndex){
  wallIndex=index
  wallPages.forEach((article,j)=>article.hidden=j!==index)
  wallTabs.forEach((button,j)=>button.classList.toggle('active',j===index))
  get('.screen').scrollTop=0
 }
 const article=wallPages[index]
 article.style.opacity=1-ease(Math.abs(offset)*2)
 article.style.transform=offset?'translateY('+(-offset*32)+'px)':''
 article.inert=Math.abs(offset)>.15
}
function visit(i,ms=navigationMs){
 if(i===target)return
 cancelAnimationFrame(frame)
 const start=performance.now(),from=pos
 direction=Math.sign(i-from)
 target=i
 cityLabel.hide()
 syncAddress(i)
 updateHeader(i)
 updateArrows(i)
 const startView=Math.min(from,5),endView=Math.min(i,5)
 const wallOnly=startView===5&&endView===5
 // Switching wall tabs only swaps text on the same screen, so it stays quick at any distance.
 const duration=reduced.matches?0:wallOnly&&ms>0?wallTabMs:ms*Math.abs(i-from)
 const flight=Math.abs(endView-startView)>1?new Set([Math.round(startView),endView]):null
 if(!wallOnly&&i>=5)drawWallPage(i)
 else if(!wallOnly&&from>=5)drawWallPage(wallIndex+5)
 locked=!!duration
 function tick(now){
  const t=duration?clamp((now-start)/duration):1
  const travel=flight?mix(t,ease(t),.4):t
  const p=mix(startView,endView,travel)
  if(wallOnly){
   pos=mix(from,i,t)
   drawWallPage(t<.5?from:i,direction*(t<.5?t:t-1))
  }else{
   draw(p,flight)
   if(t===1)pos=i
  }
  if(t<1)frame=requestAnimationFrame(tick)
  else {
   locked=false
   if(i===2)startAtlas()
   if(duration)finished=performance.now()
   if(i===3&&!reduced.matches&&!playingOrbit){
    lastOrbit=performance.now()
    frame=requestAnimationFrame(circle)
   }
  }
 }
 if(duration)frame=requestAnimationFrame(tick);else tick(start)
}
drawWallPage(0)
function circle(now){
 if(now-lastOrbit>=15&&!document.hidden){
  angle=(angle+Math.min(now-lastOrbit,120)*.00014)%(Math.PI*2)
  lastOrbit=now
  window.fly(1,1,0,0,mobile,angle)
 }
 frame=requestAnimationFrame(circle)
}
function go(i,ms=navigationMs){
 if(i<0||i>7)return
 window.scrollTo(0,i*innerHeight)
 visit(i,ms)
}
function adjacent(dir){
 return dir<0?Math.max(0,Math.ceil(pos)-1):Math.min(7,Math.floor(pos)+1)
}
function advance(dir){
 if(locked){
  if(dir===-direction)go(adjacent(dir))
  return
 }
 if(dir<0||target<5)go(target>=5?4:target+dir,dir<0?navigationMs:forwardMs)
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
 if(used||((locked||(e.deltaY>0&&now-finished<140&&target!==2))&&direction===Math.sign(e.deltaY))){used=true;return}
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
 // A wall tab keeps focus after a click, so only Space stays with it and the other keys still scroll.
 if(e.target.closest('input,button,textarea,select,summary,a')&&!(e.target.closest('#videoWall nav button')&&e.key!==' '))return
 const dir=({ArrowDown:1,PageDown:1,' ':1,PageUp:-1,ArrowUp:-1})[e.key]
 if(!dir)return
 e.preventDefault()
 // On the wall the open article scrolls first, as it does for the wheel.
 const pane=get('.screen')
 if(target>=5&&!locked&&inner(pane,dir)){
  pane.scrollBy({top:dir*(e.key.startsWith('Arrow')?60:pane.clientHeight*.85)})
  return
 }
 if(!e.repeat)advance(dir)
})
wallTabs.forEach((button,j)=>button.onclick=()=>go(5+j))
addEventListener('scroll',()=>visit(Math.min(7,Math.floor((scrollY+.5)/innerHeight))))
addEventListener('resize',()=>{prepare();go(target)})
get('#scrollCue').onclick=()=>{if(!locked)go(1)}
width=innerWidth
height=innerHeight
mobile=matchMedia('(max-width:800px),(max-aspect-ratio:1/1)').matches
draw(0)
history.scrollRestoration='manual'
restoreStop()
document.fonts.load('100px Flight').then(()=>requestAnimationFrame(()=>setTimeout(prepare,0)))

