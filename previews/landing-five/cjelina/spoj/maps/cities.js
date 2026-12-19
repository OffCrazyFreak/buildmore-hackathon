const cities=[
 ['Zagreb',15.98,45.81],['Split',16.44,43.51],['Rijeka',14.44,45.33],
 ['Osijek',18.69,45.55],['Zadar',15.23,44.12],['Pula',13.85,44.87],
 ['Slavonski Brod',18.01,45.16],['Karlovac',15.55,45.49],['Varaždin',16.34,46.31],
 ['Šibenik',15.89,43.74],['Dubrovnik',18.09,42.65],['Sisak',16.37,45.49],
 ['Bjelovar',16.84,45.9],['Koprivnica',16.83,46.16],['Vinkovci',18.81,45.29],
 ['Požega',17.68,45.34],['Virovitica',17.38,45.83],['Makarska',17.02,43.3]
]
const logoSurface=document.createElement('canvas')
logoSurface.id='emberBrands'
logoSurface.setAttribute('aria-hidden','true')
document.body.append(logoSurface)
const brands=logoSurface.getContext('2d')
let emberLogos=[]
function cityLogos([city,lon,lat]){
 function mercator(degrees){return Math.asinh(Math.tan(degrees*Math.PI/180))}
 const x=(lon-16.4)*90,y=(mercator(44.48)-mercator(lat))*16200/Math.PI
 const counts={}
 for(const [a,b,name] of region.pins){
  if(logos[name]&&Math.hypot(a-x,b-y)<9)counts[name]=(counts[name]||0)+1
 }
 const names=Object.keys(counts).sort((a,b)=>counts[b]-counts[a]).slice(0,3)
 return {city,x,y,names}
}
function layoutEmberLogos(){
 if(!emberLogos.length)emberLogos=cities.map(cityLogos)
 logoSurface.width=ctx.canvas.width
 logoSurface.height=ctx.canvas.height
 brands.setTransform(ctx.getTransform())
 const diameter=Math.min(mobile?21:34,mapScale*37)
 const placed=[]
 const copy=get("#prices").getBoundingClientRect()
 for(const marker of emberLogos){
  let x=marker.x*mapScale,y=marker.y*mapScale
  for(let i=0;i<600;i++){
   const radius=diameter*.14*Math.sqrt(i)
   x=marker.x*mapScale+Math.cos(i*2.4)*radius
   y=marker.y*mapScale+Math.sin(i*2.4)*radius
   if(mapX+x+diameter>copy.left&&mapX+x-diameter<copy.right&&
      mapY+y+diameter*.75>copy.top&&mapY+y-diameter*.75<copy.bottom)continue
   if(placed.every(p=>Math.abs(p.x-x)>diameter*1.72||Math.abs(p.y-y)>diameter*1.16))break
  }
  placed.push({x,y})
  Object.assign(marker,{dx:x/mapScale,dy:y/mapScale,size:diameter})
 }
}
function drawEmberLogos(left,top,size,alpha){
 brands.clearRect(0,0,width,height)
 brands.globalAlpha=alpha
 let active
 for(const marker of emberLogos){
  const x=left+marker.dx*size,y=top+marker.dy*size
  if(Math.hypot(pointerMap.x-x,pointerMap.y-y)<marker.size*.65)active={marker,x,y}
  else badge(marker,x,y,1,brands)
 }
 if(active)badge(active.marker,active.x,active.y,1.35,brands)
}
