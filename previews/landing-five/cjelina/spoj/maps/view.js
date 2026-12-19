let atlas=null,mapX=0,mapY=0,mapScale=1
const pointerMap={x:-999,y:-999}
window.addEventListener('pointermove',event=>{
 pointerMap.x=event.clientX
 pointerMap.y=event.clientY
})
function positionAtlas(){
 const space=mobile?get('#prices').parentElement.getBoundingClientRect().top-98:height*.8
 mapScale=Math.min(width*(mobile?.91:.71)/534,space/535)
 mapX=mobile?width/2:width*.444
 mapY=mobile?89+space/2:height*.515
 layoutEmberLogos()
}
function drawAtlas(p,zoom,targetScale){
 if(!atlas){
  const c=atlasLayer()
  drawEmbers(c)
  atlas=c.canvas
 }
 const alpha=ease((p-.46)/.51)*(1-ease(zoom/.47))
 const [x,y]=region.fer
 const size=mapScale*Math.pow(targetScale/mapScale,zoom)
 const focusX=mix(mapX+x*mapScale,width/2,zoom)
 const focusY=mix(mapY+y*mapScale,height/2,zoom)
 const left=focusX-x*size,top=focusY-y*size
 if(zoom>0)geography(left,top,size,ease(zoom/.45))
 if(alpha){
  ctx.save()
  ctx.globalAlpha=alpha
  ctx.translate(left,top)
  ctx.scale(size,size)
  ctx.drawImage(neighbours,-900,-800,1800,1600)
  ctx.drawImage(atlas,-360,-360,720,720)
  if(zoom<.15)animateAtlas(ctx,(pointerMap.x-left)/size,(pointerMap.y-top)/size)
  ctx.restore()
 }
 drawEmberLogos(left,top,size,alpha*(1-ease(zoom/.14)))
 return {left,top,size}
}
function animateAtlas(c,mx,my){
 const t=reduced.matches?0:performance.now()/1000
 c.globalCompositeOperation='lighter'
 for(let i=0;i<800;i++){
  const [x,y]=outline[i*13%outline.length]
  const age=(t*.24+noise(i))%1
  const power=Math.max(0,1-Math.hypot(x-mx,y-my)/90)
  const r=age*age*(30+noise(i+90)*70+power*110)
  const dx=Math.cos(i+age),dy=Math.sin(i+age)-.55
  const a=x+dx*r,b=y+dy*r
  const endX=a+dx*age*4,endY=b+dy*age*4
  if(!onLand(a,b)||!onLand(endX,endY))continue
  c.globalAlpha=(1-age)*.9
  c.strokeStyle=i%4?'#64ee39':'#eaffbc'
  c.lineWidth=.85
  c.beginPath()
  c.moveTo(a,b)
  c.lineTo(endX,endY)
  c.stroke()
 }
 c.globalAlpha=1
 if(onLand(mx,my))softLight(c,mx,my,48,'#45e33342')
}
let animation=0,lastPaint=0
function playAtlas(now){
 if(pos!==1||locked||reduced.matches){animation=0;return}
 if(ctx&&now-lastPaint>32&&!document.hidden){
  lastPaint=now
  ctx.save();map(1);ctx.restore()
 }
 animation=requestAnimationFrame(playAtlas)
}
function startAtlas(){
 if(!animation&&!reduced.matches)animation=requestAnimationFrame(playAtlas)
}

function onLand(x,y){
 if(Math.abs(x)>359||Math.abs(y)>359)return false
 return landMask[4*((720+Math.floor(y*2))*1440+720+Math.floor(x*2))+3]===255
}
