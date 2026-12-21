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
