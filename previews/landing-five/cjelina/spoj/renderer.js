function startCity(){
 let canvas=get('#world')
 const wall=get('#videoWall'),pins=document.querySelectorAll('#pins b')
 let worker,render,busy=false,pending,latest,started=false
 const landmark=setupLandmark(data=>{pending=data;send()})
 let ready
 window.cityReady=new Promise(resolve=>{ready=resolve})
 function apply(result){
  landmark.show(result.landmark,result.view)
  if(result.fallback){
   if(worker)return fallback()
   canvas.className='fallback'
  }
  for(const [i,[x,y]] of (result.pins||[]).entries()){
   pins[i].style.left=x+'%'
   pins[i].style.top=y+'%'
  }
  if(result.projection)wall.style.setProperty('--projection',result.projection)
  ready()
 }
 function send(){
  if(!pending||busy)return
  const data=pending
  pending=null
  if(worker){
   busy=true
   worker.postMessage(data)
  }else if(render)apply(render(data))
 }
 function fallback(){
  if(worker){
   worker.terminate()
   worker=null
   const replacement=canvas.cloneNode()
   canvas.replaceWith(replacement)
   canvas=replacement
   busy=false
  }
  const script=document.createElement('script')
  script.src=sceneURL
  script.onload=()=>{
   render=window.makeCity(canvas)
   pending=latest
   send()
  }
  script.onerror=()=>apply({fallback:true})
  document.head.append(script)
 }
 window.fly=function fly(...args){
  const wallSize=args[6]>=0?[wall.offsetWidth,wall.offsetHeight]:null
  const view={width:innerWidth,height:innerHeight,left:0,top:0}
  latest={args,w:innerWidth,h:innerHeight,dpr:devicePixelRatio,wall:wallSize,view,pointer:landmark.coords(view)}
  pending=latest
  if(started)send()
 }
 function start(){
  if(started)return
  started=true
  if(!latest)window.fly(0,0,0,0,mobile,0)
  if(location.protocol==='file:'||!canvas.transferControlToOffscreen||!window.Worker)return fallback()
  try{
   worker=new Worker(sceneURL)
   worker.onerror=fallback
   worker.onmessage=({data})=>{
    if(data.software){window.useRecordedFlight(landmark.videoFrame);return}
    busy=false
    apply(data)
    send()
   }
   const surface=canvas.transferControlToOffscreen()
   busy=true
   pending=null
   // Only the city and FER exterior stops wait for the town; the rest draw FER first.
   worker.postMessage({...latest,canvas:surface,city:[2,3].includes(Math.round(pos))},[surface])
  }catch{fallback()}
 }
 if(location.protocol==='file:')start()
 else requestAnimationFrame(()=>setTimeout(start,0))
 return landmark
}
