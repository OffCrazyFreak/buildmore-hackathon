// The city takes a moment to build, so a refresh shows the last first frame this screen drew.
const posterCache='buildmore-posters'
const posterStops=['theme','schedule']
let posterTaken=false,posterShown=null,posterWanted=null

function posterKey(stop){
 const version=new URL(sceneURL,location.href).searchParams.get('v')
 return `/poster/${version}/${stop}/${innerWidth}x${innerHeight}@${devicePixelRatio}`
}
function stopAtLoad(){
 const slug=location.pathname.split('/').filter(Boolean).at(-1)||''
 return Object.keys(routes.sections).find(key=>routes.sections[key]===slug)
}
async function showPoster(){
 const stop=stopAtLoad()
 if(!posterStops.includes(stop)||!window.caches)return
 try{
  const response=await (await caches.open(posterCache)).match(posterKey(stop))
  if(!response||posterShown===false)return
  const blob=await response.blob()
  // The live scene may have taken over while the image was read.
  if(posterShown===false)return
  const image=document.createElement('img')
  image.id='poster'
  image.alt=''
  image.src=URL.createObjectURL(blob)
  get('#world').before(image)
  posterShown=image
 }catch{}
}
function hidePoster(){
 const image=posterShown
 posterShown=false
 if(!image)return
 image.classList.add('gone')
 setTimeout(()=>{URL.revokeObjectURL(image.src);image.remove()},400)
}
function wantPoster(args){
 const stop=['home','goal','about','theme','schedule'][Math.round(pos)]
 if(posterTaken||!posterStops.includes(stop)||locked||Math.abs(pos-Math.round(pos))>1e-6||args[5]!==0)return false
 posterTaken=true
 // The snapshot arrives later, so it is filed under the stop and screen it was asked for.
 posterWanted=posterKey(stop)
 return true
}
async function savePoster(blob){
 if(!window.caches)return
 try{
  const key=posterWanted
  if(!key)return
  const cache=await caches.open(posterCache)
  const version=key.split('/')[2]
  for(const request of await cache.keys())if(!new URL(request.url).pathname.startsWith('/poster/'+version+'/'))await cache.delete(request)
  await cache.put(key,new Response(blob,{headers:{'content-type':blob.type}}))
 }catch{}
}
showPoster()
