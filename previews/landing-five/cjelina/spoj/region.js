function loadGraphic(src){
 const image=new Image()
 image.decoding='async'
 image.src=src
 return image
}
const citySpan=6144/862
const levels=[...region.layers,[region.fer[0]-citySpan/2,region.fer[1]-citySpan/2,citySpan,region.cityTexture]]
const layers=levels.map(([x,y,d])=>[x,y,d,{width:0}])
function showLevel(index,image){
 layers[index][3]=image
 if(pos===1&&!locked)draw(1)
}
function decodeLevel(index){
 const image=loadGraphic(levels[index][3])
 image.onload=()=>showLevel(index,image)
}
function loadLevels(){
 if(location.protocol==='file:'||!window.Worker)return levels.forEach((_,i)=>decodeLevel(i))
 const worker=new Worker('levels.js')
 worker.onmessage=({data:{image,index}})=>image?showLevel(index,image):decodeLevel(index)
 worker.onerror=()=>levels.forEach((_,i)=>decodeLevel(i))
 worker.postMessage(levels.map(layer=>layer[3]))
}
requestAnimationFrame(loadLevels)
const logos=Object.fromEntries(Object.entries(region.logos).map(([name,src])=>[name,loadGraphic(src)]))
const outline=region.rings.flat()
const boundary=new Path2D()
for(const ring of region.rings){
 boundary.moveTo(...ring[0])
 for(const pt of ring)boundary.lineTo(...pt)
 boundary.closePath()
}
let groups=[],unit,scale,mapOffsetY=0,mapWidth
function layoutRegion(){
 const panel=get('#prices').parentElement
 const mapTop=mobile?92:0
 const mapBottom=mobile?panel.getBoundingClientRect().top-18:height
 const mapHeight=Math.max(100,mapBottom-mapTop)
 mapOffsetY=mobile?(mapTop+mapBottom-height)/2:0
 mapWidth=mobile?width-get("#mapVariants").offsetWidth-5:width
 scale=Math.min(mapWidth*(mobile?.86:.92)/534,mapHeight*.91/525)
 unit=scale*534
 const size=Math.max(20,Math.min(36,unit*.046))
 const gap=size/scale
 const clusters=[]
 for(const [x,y,chain] of region.pins){
  let group=clusters.find(g=>Math.hypot((x-g.x)/1.8,(y-g.y)/1.48)<gap)
  if(!group){
   group={x,y,n:0,counts:{}}
   clusters.push(group)
  }
  group.n++
  group.x+=(x-group.x)/group.n
  group.y+=(y-group.y)/group.n
  group.counts[chain]=(group.counts[chain]||0)+1
 }
 for(let i=clusters.length-1;i>0;i--){
  const g=clusters[i]
  const other=clusters.slice(0,i).find(o=>Math.abs(o.x-g.x)<1.54*gap&&Math.abs(o.y-g.y)<1.26*gap)
  if(!other)continue
  other.x=(other.x*other.n+g.x*g.n)/(other.n+g.n)
  other.y=(other.y*other.n+g.y*g.n)/(other.n+g.n)
  other.n+=g.n
  for(const [name,n] of Object.entries(g.counts))other.counts[name]=(other.counts[name]||0)+n
  clusters.splice(i,1)
 }
 groups=clusters.sort((a,b)=>b.n-a.n).map(g=>{
  const names=Object.keys(g.counts).sort((a,b)=>g.counts[b]-g.counts[a]).slice(0,3)
  return {...g,names,size}
 })
 if(mobile)return
 panel.style.setProperty('--u',unit+'px')
}
function badge(group,x,y,amount,brush=ctx){
 const size=group.size
 brush.save()
 brush.translate(x,y)
 brush.scale(size/36*amount,size/36*amount)
 for(let i=group.names.length-1;i>=0;i--){
  const logo=logos[group.names[i]]
  if(!logo.naturalWidth)continue
  brush.save()
  const sign=[0,-1,1][i]
  brush.translate(sign*10,Math.abs(sign)*2)
  brush.rotate(sign*.175)
  brush.fillStyle='white'
  brush.strokeStyle='#14232f'
  brush.lineWidth=2
  brush.beginPath();brush.roundRect(-17,-17,34,34,8);brush.fill();brush.stroke()
  brush.beginPath();brush.roundRect(-16,-16,32,32,7);brush.clip()
  const k=32/Math.max(logo.width,logo.height)
  brush.drawImage(logo,-logo.width*k/2,-logo.height*k/2,logo.width*k,logo.height*k)
  brush.restore()
 }
 if(group.n>1){
  brush.font='bold 12px system-ui'
  const w=Math.max(20,brush.measureText(group.n).width+9)
  brush.fillStyle='#94f46e';brush.strokeStyle='#102931';brush.lineWidth=2
  brush.beginPath();brush.roundRect(10-w/2,-26,w,19,10);brush.fill();brush.stroke()
  brush.fillStyle='#0a1e0a';brush.fillText(group.n,10,-16)
 }
 brush.restore()
}
// Blend the edge of the offline mosaic into the scene on tall screens.
function fadeMapEdge(bottom){
 const fade=Math.min(160,height*.2)
 if(bottom>=height+fade)return
 const start=bottom-fade
 const gradient=ctx.createLinearGradient(0,start,0,bottom)
 gradient.addColorStop(0,'#0000')
 gradient.addColorStop(1,'#000')
 ctx.globalCompositeOperation='destination-out'
 ctx.globalAlpha=1
 ctx.fillStyle=gradient
 ctx.fillRect(0,start,width,fade+1)
}
function geography(cx,cy,k,t){
 ctx.save()
 ctx.translate(cx,cy);ctx.scale(k,k)
 if(!t){ctx.restore();return}
 const visible=layers.filter(([x,y,d,img])=>img.width&&x*k+cx<=0&&y*k+cy<=0&&(x+d)*k+cx>=width&&(y+d)*k+cy>=height)
 const top=visible.at(-1)
 const blend=top?ease((top[2]*k/Math.max(width,height)-1.4)/.8):0
 const active=visible.length?visible.slice(blend===1?-1:-2):layers.slice(0,1)
 for(const [x,y,d,img] of active){
  if(!img.width)continue
  ctx.globalAlpha=t*(d>500?1:ease((d*k/Math.max(width,height)-1.4)/.8))
  if(!ctx.globalAlpha)continue
  const factor=img.width/(d*k)
  ctx.save()
  ctx.setTransform(ctx.canvas.width/width,0,0,ctx.canvas.height/height,0,0)
  ctx.drawImage(img,(-cx-x*k)*factor,(-cy-y*k)*factor,width*factor,height*factor,0,0,width,height)
  if(img===layers[0][3])fadeMapEdge(cy+(y+d)*k)
  ctx.restore()
 }
 ctx.globalAlpha=t*(1-ease((k/scale-1)/2))
 ctx.fillStyle='#92b5b4'
 ctx.font='600 '+Math.max(10,unit*.014)/k+'px system-ui'
 for(const [label,x,y] of [['S L O V E N I J A',-242,-192],['M A Đ A R S K A',202,-228],['S R B I J A',386,16],['I T A L I J A',-483,-52],['J A D R A N S K O   M O R E',-220,163],['A U S T R I J A',-115,-374],['C R N A   G O R A',366,246]]){
  const edge=ctx.measureText(label).width*k/2+8
  if(cx+x*k>edge&&cx+x*k<width-edge)ctx.fillText(label,x,y)
 }
 ctx.globalAlpha=t
 if(k>scale*7){ctx.restore();return}
 ctx.fillStyle='#5ae4451c' ;ctx.fill(boundary)
 ctx.lineWidth=1.6/k;ctx.strokeStyle='#81fa65';ctx.stroke(boundary)
 ctx.restore()
}
