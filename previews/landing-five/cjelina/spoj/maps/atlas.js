// Artwork uses the same local Mercator coordinates as the map and the FER camera.
function softLight(c,x,y,r,color){
 const gradient=c.createRadialGradient(x,y,0,x,y,r)
 gradient.addColorStop(0,color)
 gradient.addColorStop(1,'#44df3000')
 c.fillStyle=gradient
 c.fillRect(x-r,y-r,2*r,2*r)
}
function project(x,y){
 return mapStyle==='reljef'?[x+.26*y,.74*y-.13*x]:[x,y]
}
function noise(i){
 const n=Math.sin(i*37.61+1.4)*41397.73
 return n-Math.floor(n)
}
function outlinePath(c,width,color){
 c.strokeStyle=color
 c.lineWidth=width
 c.lineJoin='round'
 c.stroke(boundary)
}
function atlasLayer(){
 const layer=document.createElement('canvas')
 layer.width=layer.height=1440
 const c=layer.getContext('2d',{willReadFrequently:true})
 c.setTransform(2,0,0,2,720,720)
 return c
}
function drawSky(c){
 for(let i=0;i<1900;i++){
  const x=noise(i)*718-359,y=noise(i+2900)*718-359
  c.fillStyle=i%4?'#58d03b4d':'#c0ff9966'
  c.fillRect(x,y,.4+noise(i+90)*.66,.68)
 }
}
function drawEmbers(c){
 drawSky(c)
 c.fillStyle='#0c1b10'
 c.fill(boundary)
 c.globalCompositeOperation='lighter'
 outlinePath(c,6,'#32da2111')
 outlinePath(c,2,'#44df3033')
 outlinePath(c,.52,'#93ff80b5')
 for(const [x,y] of region.pins){
  c.fillStyle='#52f43785'
  c.fillRect(x-.54,y-.54,1.08,1.08)
 }
 for(let i=0;i<14000;i++){
  const [x,y]=outline[i%outline.length]
  const u=noise(i+18273),r=Math.pow(u,4)*62
  const dx=Math.cos(i*1.72),dy=Math.sin(i*1.72)
  c.fillStyle=i%3?'#3ae82377':'#daffc79e'
  c.fillRect(x+r*dx,y+r*dy,.4+u*.44,.65)
 }
 for(const g of groups.slice(0,40)){
  softLight(c,g.x,g.y,Math.min(24,Math.sqrt(g.n)*1.3),'#47ef3d54')
 }
}
function drawRelief(c){
 c.save()
 c.transform(1,-.13,.26,.74,0,0)
 for(let z=29;z>=0;z--){
  c.save()
  c.translate(0,z)
  c.fillStyle=z?'#0c2013':'#15381b'
  c.fill(boundary)
  if(z%5===0)outlinePath(c,z?.85:1.55,z?'#32893c':'#baff8c')
  c.restore()
 }
 c.clip(boundary)
 c.fillStyle='#85ea6f55'
 for(let x=-270;x<270;x+=5)for(let y=-270;y<270;y+=5)c.fillRect(x,y,.92,.92)
 c.restore()
 const bins=new Map()
 for(const [x,y] of region.pins){
  const key=Math.round(x/4)+','+Math.round(y/4)
  if(!bins.has(key))bins.set(key,{point:project(x,y),n:0})
  bins.get(key).n++
 }
 for(const {point:[x,y],n} of [...bins.values()].sort((a,b)=>a.point[1]-b.point[1])){
  const h=Math.log2(1+n)*11
  c.fillStyle=n>4?'#6eef3a':'#2ca533'
  c.fillRect(x-1.45,y-h,2.9,h)
  c.fillStyle='#072d1b99'
  c.fillRect(x,y-h,1.5,h)
  c.fillStyle='#dbffb6'
  c.fillRect(x-1.45,y-h,2.9,1.6)
  if(n>14)softLight(c,x,y-h,12,'#97ff7877')
 }
}
function drawChains(c){
 c.save()
 c.clip(boundary)
 c.fillStyle='#122118'
 c.fillRect(-280,-280,560,560)
 for(let x=-270;x<270;x+=3.5){
  c.fillStyle='#99e4973d'
  c.fillRect(x,-270,noise(x)*2.5+.2,540)
 }
 c.restore()
 outlinePath(c,.8,'#9bcb97aa')
 c.globalCompositeOperation='lighter'
 for(const [x,y,id] of region.pins){
  const active=!selectedChain||id===selectedChain
  if(!active)continue
  const size=selectedChain?1.9:1.05
  c.fillStyle=selectedChain?'#adff79':'#60d84d'
  c.beginPath()
  c.arc(x,y,size,0,Math.PI*2)
  c.fill()
  if(selectedChain)softLight(c,x,y,6,'#57fe4280')
 }
}
