let frameId=0,target=0,smallScreen=false,w=0,h=0
const atlas=$('.atlas'),sheet=document.createElement('canvas'),brush=sheet.getContext('2d',{willReadFrequently:true})
sheet.width=600;sheet.height=540
const count=6600,clouds=[],labels=['','BuildMore','Tema','Raspored','Partneri','Pitanja','Prijava']
let seed=475
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const dust=Array.from({length:460},()=>[rand(),rand(),rand()])
function sample(){
 const pixels=brush.getImageData(0,0,600,540).data,points=[]
 function lit(i){return pixels[i+3]>100}
 for(let i=0;i<pixels.length;i+=4){
 if(!lit(i))continue
 if(rand()<.22)points.push([i/4%600-300,Math.floor(i/2400)-270,1])
 }
 const chosen=[]
 for(let i=0;i<count;i++){
 const j=Math.floor(rand()*points.length)
 chosen.push(points[j])
 if(points.length>count)points[j]=points.pop()
 }
 return chosen.sort((a,b)=>a[0]-b[0])
}
const coast=COAST,cities=CITIES,current=[]
function prepare(){
 const outline=Array.from({length:count},(_,i)=>[...coast[i%coast.length],i<coast.length?1:0])
 clouds.push(outline.sort((a,b)=>a[0]-b[0]))
 for(let i=1;i<=6;i++){
 brush.clearRect(0,0,600,540)
 brush.save()
 brush.translate(142,30);brush.scale(3.16,3.16)
 brush.lineWidth=2.8;brush.lineJoin='round';brush.lineCap='round';brush.strokeStyle='white'
 brush.stroke(new Path2D(paths[i]))
 brush.restore()
 brush.fillStyle='white';brush.textAlign='center';brush.font='bold 92px Arial'
 brush.fillText(labels[i],300,465,550)
 clouds.push(sample())
 }
 current.push(...clouds[target].map(point=>point.slice()))
 cityStart=target===0?1:0
 measure()
}
const pricesLayer=$('.city-prices')
const topButton=$('#up')
let settle
function avoidOverlap(){
 const box=topButton.getBoundingClientRect()
 const blocked=[[.5,.5],[.1,.1],[.9,.9],[.1,.9],[.9,.1]].some(([x,y])=>{
 const hit=document.elementsFromPoint(box.x+x*box.width,box.y+y*box.height).find(node=>!topButton.contains(node))
 const control=hit?.closest('a,button,input,textarea,select,summary,label')
 return control&&control.getBoundingClientRect().height<=96
 })
 topButton.inert=scrollY<600||blocked
}
topButton.onclick=()=>window.scrollTo({top:0,behavior:reduced.matches?'instant':'smooth'})
let start=0,from=[],cityStart=1,cityAlpha=1
function read(){
 header.classList.toggle('scrolled',scrollY>38)
 clearTimeout(settle)
 if(scrollY<600)topButton.inert=true
 else settle=setTimeout(avoidOverlap,150)
 const next=Math.max(0,chapters.findLastIndex(el=>el.getBoundingClientRect().top<=innerHeight/2))
 if(next!==target&&clouds.length){
 from=current.map(point=>point.slice())
 cityStart=cityAlpha
 start=performance.now()
 }
 if(next!==0)pricesLayer.classList.remove("ready")
 target=next
 all('nav a').forEach((a,j)=>a.classList.toggle('active',target===j+1))
 if(!frameId)frameId=requestAnimationFrame(draw)
}
function measure(){
 smallScreen=innerWidth<=900
 w=stars.width=innerWidth;h=stars.height=innerHeight
 read()
}
function draw(now){
 frameId=0
 if(!clouds.length)return
 const f=reduced.matches||!from.length?1:Math.min(1,Math.max(0,(now-start)/820))
 const mix=f*f*(3-2*f)
 const drift=sin(mix*PI)
 cityAlpha=cityStart+((target===0?1:0)-cityStart)*mix
 for(let i=0;i<count;i++){
 const b=clouds[target][i],a=from[i]||b,p=current[i]
 p[0]=a[0]+(b[0]-a[0])*mix+sin(i*13)*drift*29
 p[1]=a[1]+(b[1]-a[1])*mix+cos(i*7)*drift*21
 p[2]=a[2]+(b[2]-a[2])*mix
 }
 constellation(reduced.matches?0:now)
 if(f<1)frameId=requestAnimationFrame(draw)
}
function constellation(clock){
 if(clouds.length!==7)return
 const t=clock/1350
 ink.clearRect(0,0,w,h)
 ink.fillStyle='#bdffd3'
 for(const [x,y,a] of dust){
 ink.globalAlpha=.23+.15*sin(t+x*98)
 ink.fillRect(x*w,y*h,a*1.7,a*1.7)
 }
 if(target===3)return
 let x=w*.744,y=h*.535,size=Math.min(w*.49,h*.88),opacity=1
 if(smallScreen){
 const box=atlas.getBoundingClientRect()
 const band=spaces[0].offsetHeight
 const pin=Math.min(1,Math.max(0,scrollY/(box.top+scrollY+box.height*.5-70-band*.5)))
 const fade=Math.min(1,Math.max(0,(pin-.42)*1.8))
 const bg=ink.createLinearGradient(0,0,0,84+band)
 bg.addColorStop(0,'#031012');bg.addColorStop(.86,'#061b1b');bg.addColorStop(1,'#061b1b00')
 ink.globalAlpha=fade;ink.fillStyle=bg;ink.fillRect(0,0,w,84+band)
 x=w/2;y=Math.max(box.top+box.height/2,70+band*.5)
 size=Math.min(w*.96,box.height*1.13)*(1-pin)+band*1.02*pin
 }
 const priced=target===0&&cityAlpha>.96&&(!smallScreen||atlas.getBoundingClientRect().top>45)
 pricesLayer.classList.toggle('ready',priced)
 if(priced){
  pricesLayer.style.width=size+'px'
  pricesLayer.style.left=(x-size/2)+'px'
  pricesLayer.style.top=(y-size*.45)+'px'
 }
 ink.save();ink.translate(x,y);ink.scale(size/600,size/600)
 ink.globalCompositeOperation='lighter'
 for(let i=0;i<count;i++){
 const p=current[i]
 if(p[2]<.002)continue
 const v=sin(t+i*13),f=i%71===0
 const l=p[0]+v*.28,m=p[1]+cos(t+i*7)*.28
 const r=f?2.9:i%5===0?2.1:1.55+cityAlpha*.42
 ink.globalAlpha=p[2]*(.75+.22*v)
 ink.fillStyle=i%6===0?'#62efdf':i%3===0?'#e7ffd1':'#9efe77'
 ink.fillRect(l,m,r,r)
 if(f){
 ink.fillRect(l-4,m+1,11,.8);ink.fillRect(l+1,m-4,.8,11)
 }
 }
 if(!priced&&cityAlpha>.001){
 for(const [cx,cy] of cities){
 const halo=ink.createRadialGradient(cx,cy,0,cx,cy,15)
 halo.addColorStop(0,'#edffae');halo.addColorStop(.24,'#adff6577');halo.addColorStop(1,'#52ff6a00')
 ink.globalAlpha=cityAlpha;ink.fillStyle=halo;ink.fillRect(cx-15,cy-15,30,30)
 ink.fillStyle='#fffde5';ink.beginPath()
 const r=6+sin(t+cx)
 ink.moveTo(cx-r,cy);ink.quadraticCurveTo(cx,cy,cx,cy-r*1.35)
 ink.quadraticCurveTo(cx,cy,cx+r,cy);ink.quadraticCurveTo(cx,cy,cx,cy+r*1.35)
 ink.quadraticCurveTo(cx,cy,cx-r,cy);ink.fill()
 }
 }
 ink.restore()
}
