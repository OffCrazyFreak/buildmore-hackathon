// Machines without a graphics driver can play the same camera path as a local video.
const orbitLead=40/30
function orbitAngle(time){return Math.max(0,time-orbitLead)*Math.PI*2/45}
function prepareOrbit(onFrame){
 const canvas=get('#world')
 if(reduced.matches)return null
 const video=document.createElement('video')
 if(!video.canPlayType('video/webm; codecs="vp9"'))return null
 video.muted=true
 video.playsInline=true
 video.preload='auto'
 video.setAttribute('aria-hidden','true')
 video.id='orbit'
 canvas.after(video)
 const lead=orbitLead
 function track(_,frame){
  onFrame(video,frame.mediaTime)
  video.requestVideoFrameCallback(track)
 }
 if(video.requestVideoFrameCallback)video.requestVideoFrameCallback(track)
 let active=false,failed=false,source=''
 let clip
 async function resize(){
  const file=matchMedia('(max-aspect-ratio:1/1)').matches?'orbit-576.webm':'orbit-1344.webm'
  if(source===file)return
  source=file
  // The local static server has no byte ranges. A blob allows seeking past the introduction on each loop.
  if(location.protocol==='file:'){video.src=file;return}
  try{
   const response=await fetch(file)
   if(!response.ok)throw Error(response.status)
   const data=await response.blob()
   if(source!==file)return
   if(clip)URL.revokeObjectURL(clip)
   clip=URL.createObjectURL(data)
   video.src=clip
   if(active)play()
  }catch{if(source===file)fail()}
 }
 resize()
 window.addEventListener('resize',resize)
 function fail(){
  failed=true
  video.hidden=true
  if(active)draw(pos)
 }
 function play(){
  video.play().catch(error=>{if(error.name!=='AbortError')fail()})
 }
 video.addEventListener('error',fail)
 video.addEventListener('loadeddata',()=>{
  if(pos!==3||locked||active||failed||reduced.matches)return
  draw(pos)
  if(playingOrbit)cancelAnimationFrame(frame)
 })
 video.addEventListener('ended',()=>{
  if(!active)return
  video.currentTime=lead
  play()
 })
 video.hidden=true
 return function orbitAt(p){
  const show=p>1.31&&p<=2&&!failed&&!reduced.matches
  if(show&&!active&&video.readyState<2)return false
  if(show!==active){
   active=show
   video.hidden=!show
   if(show){
    if(p===2&&video.currentTime<lead)video.currentTime=lead
    play()
   }else{
    video.pause()
    angle=orbitAngle(video.currentTime)
    if(p<=1.31)video.currentTime=0
   }
  }
  return active
 }
}
