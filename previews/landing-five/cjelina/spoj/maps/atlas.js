// Artwork uses the same local Mercator coordinates as the map and the FER camera.
function softLight(c,x,y,r,color){
 const gradient=c.createRadialGradient(x,y,0,x,y,r)
 gradient.addColorStop(0,color)
 gradient.addColorStop(1,'#44df3000')
 c.fillStyle=gradient
 c.fillRect(x-r,y-r,2*r,2*r)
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
let neighbours,landMask
function drawEmbers(c){
 if(!neighbours){
  const mask=atlasLayer()
  mask.fill(boundary)
  landMask=mask.getImageData(0,0,1440,1440).data
  neighbours=document.createElement('canvas')
  neighbours.width=2700
  neighbours.height=2400
  const background=neighbours.getContext('2d')
  background.setTransform(1.5,0,0,1.5,1350,1200)
  const borders=new Path2D(borderData)
  background.strokeStyle='#4ee44b14'
  background.lineWidth=3
  background.stroke(borders)
  background.strokeStyle='#83ed775c'
  background.lineWidth=1
  background.stroke(borders)
 }
 c.fillStyle='#0c1b10'
 c.fill(boundary)
 c.globalCompositeOperation='lighter'
 outlinePath(c,6,'#32da2111')
 outlinePath(c,2,'#44df3033')
 outlinePath(c,.85,'#93ff80d9')
 c.clip(boundary)
 for(const [x,y] of region.pins){
  c.fillStyle='#52f43785'
  c.fillRect(x-.54,y-.54,1.08,1.08)
 }
 for(const g of groups.slice(0,40)){
  softLight(c,g.x,g.y,Math.min(24,Math.sqrt(g.n)*1.3),'#47ef3d54')
 }
}
