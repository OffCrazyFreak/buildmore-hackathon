const get=s=>document.querySelector(s)
let ctx
const clamp=x=>Math.min(1,Math.max(0,x))
function ease(t){t=clamp(t);return t*t*(3-2*t)}
const mix=(a,b,t)=>a+(b-a)*t
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let finished=-1000,width,height,mobile,pixels=[],target=0,pos=0,frame,locked=false
const coast=outline.slice()
for(const list of [coast])for(let i=list.length-1;i>0;i--){
 const j=Math.floor(Math.random()*(i+1))
 ;[list[i],list[j]]=[list[j],list[i]]
}
let seed=1127
for(let i=region.pins.length-1;i>0;i--){
 seed=seed*16807%2147483647
 const j=seed%(i+1)
 ;[region.pins[i],region.pins[j]]=[region.pins[j],region.pins[i]]
}
const paths=Array.from({length:Math.max(coast.length,4200)},()=>[Math.random()-.5,Math.random()-.5,Math.random()*.24])
let direction=0,angle=0,lastOrbit=0
function prepare(){
 ctx??=get('#sky').getContext('2d')
 width=innerWidth;height=innerHeight
 mobile=matchMedia('(max-width:800px),(max-aspect-ratio:1/1)').matches
 const ratio=Math.min(2,devicePixelRatio)
 ctx.canvas.width=width*ratio;ctx.canvas.height=height*ratio
 ctx.scale(ratio,ratio)
 ctx.textBaseline='middle';ctx.textAlign='center'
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
function map(p,flight){
 ctx.clearRect(0,0,width,height)
 const passing=flight&&!flight.has(1)
 const zoom=passing?ease((p-.76)/.61):ease((p-1)/.35)
 // One map unit spans 862 metres at FER. Match the first overhead frame.
 const targetScale=height*862/(2*2750*Math.tan(19*Math.PI/180))
 const art=drawAtlas(p,zoom,targetScale)
 ctx.fillStyle='#b6ff92'
 if(p<=0)return
 ctx.globalAlpha=ease(p*5)*(1-ease((p-.94)/.18))
 const n=paths.length
 for(let i=0;ctx.globalAlpha&&i<n;i++){
  const [x,y]=pixels[Math.floor(i*pixels.length/n)]||[0,0]
  const [a,b]=coast[Math.floor(i*coast.length/n)]
  const toX=art.left+a*art.size
  const toY=art.top+b*art.size
  const [dx,dy,delay]=paths[i],u=ease((p-delay)/.76),arc=4*u*(1-u)
  ctx.fillRect(mix(x,toX,u)+dx*width*.55*arc,mix(y,toY,u)+dy*height*.8*arc,mobile?1:1.55,mobile?1:1.55)
 }
 ctx.globalAlpha=1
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
let orbitAt=null
window.useRecordedFlight=onFrame=>{orbitAt??=prepareOrbit(onFrame)}
let playingOrbit=false
const forwardMs=2000
const navigationMs=750
const wallTabMs=250
const entrance=31/51
function draw(p,flight=null){
 pos=p
 show("#hero",1-ease(p*4))
 window.setSparks(1-ease(p/.74))
 const rise=ease((p-1.31)/.08)
 const passingCity=flight&&!flight.has(2)
 const passingCampus=flight&&!flight.has(3)
 const orbit=passingCity?ease((p-1.31)/1.22):ease((p-1.34)/.66)
 const side=passingCity?(passingCampus?0:ease((p-1.4)/1.6)):ease((p-1.50)/.50)
 const approach=passingCity?1.32:2
 const close=ease((p-approach)/((passingCampus?3.46:3)-approach))
 const descent=passingCampus?2.45:3
 const door=ease((p-descent)/(3+entrance-descent))
 const step=(p-3-entrance)/(1-entrance)
 show('#sky',p>0?1-rise:0)
 if(ctx&&p>0&&p<1.39){ctx.save();map(p,flight);ctx.restore()}
 const mapOpacity=flight&&!flight.has(1)?0:ease((p-.61)/.39)*(1-ease((p-1)/.09))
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
 const index=Math.max(0,Math.round(position)-4)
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
 const startView=Math.min(from,4),endView=Math.min(i,4)
 const wallOnly=startView===4&&endView===4
 // Switching wall tabs only swaps text on the same screen, so it stays quick at any distance.
 const duration=reduced.matches?0:wallOnly&&ms>0?wallTabMs:ms*Math.abs(i-from)
 const flight=Math.abs(endView-startView)>1?new Set([Math.round(startView),endView]):null
 if(!wallOnly&&i>=4)drawWallPage(i)
 else if(!wallOnly&&from>=4)drawWallPage(wallIndex+4)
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
   if(i===1)startAtlas()
   if(duration)finished=performance.now()
   if(i===2&&!reduced.matches&&!playingOrbit){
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
 if(i<0||i>6)return
 window.scrollTo(0,i*innerHeight)
 visit(i,ms)
}
function adjacent(dir){
 return dir<0?Math.max(0,Math.ceil(pos)-1):Math.min(6,Math.floor(pos)+1)
}
function advance(dir){
 if(locked){
  if(dir===-direction)go(adjacent(dir))
  return
 }
 if(dir<0||target<4)go(target>=4?3:target+dir,dir<0?navigationMs:forwardMs)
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
 if(used||((locked||(e.deltaY>0&&now-finished<140&&target!==1))&&direction===Math.sign(e.deltaY))){used=true;return}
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
wallTabs.forEach((button,j)=>button.onclick=()=>go(4+j))
addEventListener('scroll',()=>visit(Math.min(6,Math.floor((scrollY+.5)/innerHeight))))
addEventListener('resize',()=>{prepare();go(target)})
get('#scrollCue').onclick=()=>{if(!locked)go(1)}
width=innerWidth
height=innerHeight
mobile=matchMedia('(max-width:800px),(max-aspect-ratio:1/1)').matches
draw(0)
history.scrollRestoration='manual'
addEventListener('hashchange',()=>{if(location.hash.startsWith('#spoj/'))restoreStop()})
restoreStop()
document.fonts.load('100px Flight').then(()=>requestAnimationFrame(()=>setTimeout(prepare,0)))

