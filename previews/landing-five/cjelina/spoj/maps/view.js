let selectedChain='',atlas=null,mapX=0,mapY=0,mapScale=1
const pointerMap={x:-999,y:-999}
function positionAtlas(){
 const space=mobile?get('#prices').parentElement.getBoundingClientRect().top-98:height*.8
 const relief=mapStyle==='reljef'
 const span=relief?558:534
 const available=mobile?mapWidth*.91:width*(mapStyle==='iskre'?.71:.51)
 mapScale=Math.min(available/span,space/(relief?500:535))
 mapX=mobile?mapWidth/2:width*({iskre:.444,reljef:.693,lanci:.31})[mapStyle]
 mapY=mobile?89+space/2:height*.515
 if(relief){mapX+=mapScale*15;mapY+=mapScale*22}
}
function drawAtlas(p,zoom,targetScale){
 if(!atlas){
  const c=atlasLayer()
  ;({iskre:drawEmbers,reljef:drawRelief,lanci:drawChains})[mapStyle](c)
  atlas=c.canvas
 }
 const alpha=ease((p-.46)/.51)*(1-ease(zoom/.47))
 const [zx,zy]=region.fer
 const [x,y]=project(zx,zy)
 const size=mapScale*Math.pow(targetScale/mapScale,zoom)
 const focusX=mix(mapX+x*mapScale,width/2,zoom)
 const focusY=mix(mapY+y*mapScale,height/2,zoom)
 const left=focusX-x*size,top=focusY-y*size
 if(zoom>0)geography(focusX-zx*size,focusY-zy*size,size,ease(zoom/.45))
 if(alpha){
  ctx.save()
  ctx.globalAlpha=alpha
  ctx.translate(left,top)
  ctx.scale(size,size)
  ctx.drawImage(atlas,-360,-360,720,720)
  if(zoom<.15)animateAtlas(ctx,(pointerMap.x-left)/size,(pointerMap.y-top)/size)
  ctx.restore()
  if(mapStyle==='iskre')drawEmberLogos(left,top,size,alpha)
 }
 return {left,top,size}
}
function animateAtlas(c,mx,my){
 const t=reduced.matches?0:performance.now()/1000
 if(mapStyle!=='iskre'){
  c.fillStyle='#82ef6c'
  for(let i=0;i<420;i++){
   const [x,y]=project(...region.pins[i])
   const age=(noise(i)+t*.16)%1
   c.globalAlpha=.72*Math.sin(age*Math.PI)
   c.fillRect(x+Math.sin(i)*age*55,y-age*115,.85,1.8)
  }
  c.globalAlpha=1
 }
 if(mapStyle==='iskre'){
  c.globalCompositeOperation='lighter'
  for(let i=0;i<800;i++){
   const [x,y]=outline[i*13%outline.length]
   const age=(t*.24+noise(i))%1
   const power=Math.max(0,1-Math.hypot(x-mx,y-my)/90)
   const r=age*age*(30+noise(i+90)*70+power*110)
   const dx=Math.cos(i+age),dy=Math.sin(i+age)-.55
   c.globalAlpha=(1-age)*.9
   c.strokeStyle=i%4?'#64ee39':'#eaffbc'
   c.lineWidth=.85
   c.beginPath()
   c.moveTo(x+dx*r,y+dy*r)
   c.lineTo(x+dx*(r+age*4),y+dy*(r+age*4))
   c.stroke()
  }
  c.globalAlpha=1
  if(Math.abs(mx)<300&&Math.abs(my)<300)softLight(c,mx,my,48,'#45e33342')
 }
 if(mapStyle==='lanci'){
  const y=520*((t/7+.25)%1)-260
  c.save()
  c.clip(boundary)
  const beam=c.createLinearGradient(0,y-54,0,y)
  beam.addColorStop(0,'#83ff4800');beam.addColorStop(1,'#83ff4866')
  c.fillStyle=beam;c.fillRect(-280,y-54,560,54)
  c.fillStyle='#c8ff90';c.fillRect(-280,y,560,1.3)
  c.restore()
 }
 if(mapStyle==='reljef'){
  const [x,y]=project(...region.fer)
  c.translate(x,y)
  c.transform(1,-.13,.26,.74,0,0)
  c.strokeStyle='#c2ff96'
  for(let i=0;i<3;i++){
   const phase=(t*.28+i/3)%1
   c.globalAlpha=(1-phase)*.75
   c.beginPath();c.arc(0,0,phase*168,0,Math.PI*2);c.stroke()
  }
 }
}
let animation=0,lastPaint=0
function playAtlas(now){
 if(!mapStyle||pos!==1||locked||reduced.matches){animation=0;return}
 if(ctx&&now-lastPaint>32&&!document.hidden){
  lastPaint=now
  ctx.save();map(1);ctx.restore()
 }
 animation=requestAnimationFrame(playAtlas)
}
function startAtlas(){
 if(mapStyle&&!animation&&!reduced.matches)animation=requestAnimationFrame(playAtlas)
}

// Anchor each logo to the nearest actual store of that chain.
const emberLogos=[
 ['konzum',-39,-169],['spar',-155,-115],['plodine',-222,-48],
 ['kaufland',14,-234],['lidl',-104,79],['studenac',-8,161],
 ['tommy',69,193],['ribola',195,245],['boso',218,-160],
 ['ntl',124,-145],['ktc',40,-148],['gavranovic',-30,-81]
].flatMap(([name,x,y])=>{
 function distance(pin){return (pin[0]-x)**2+(pin[1]-y)**2}
 const store=region.pins.filter(pin=>pin[2]===name)
  .reduce((a,b)=>a&&distance(a)<distance(b)?a:b,null)
 if(!store||!logos[name])return []
 return {x:store[0],y:store[1],names:[name],n:1}
})
function drawEmberLogos(left,top,size,alpha){
 const diameter=Math.min(mobile?25:38,size*43)
 ctx.save()
 ctx.globalAlpha=alpha
 for(const marker of emberLogos){
  const x=left+marker.x*size,y=top+marker.y*size
  const hover=Math.hypot(pointerMap.x-x,pointerMap.y-y)<diameter*.75
  marker.size=diameter*(hover?1.32:1)
  softLight(ctx,x,y,marker.size,'#7aff5e80')
  badge(marker,x,y,1)
 }
 ctx.restore()
}
