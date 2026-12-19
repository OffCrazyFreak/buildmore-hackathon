import {landmarkPicker} from './landmarks'
import {walk} from './hall'
import {hybridFER} from './fer'
import {addModels} from './city'
import * as T from 'three'
import {houseRoofs} from '../prelet/houses'
import {terrain} from '../tlocrt/city'
import {texture,detail} from '../tlocrt/data'

export function makeCity(canvas,images,{gate=images,full}={}){
const night=true
const scene=new T.Scene(),camera=new T.PerspectiveCamera(38,1,.25,9000)
function generate(city,bitmaps,three=T){
 const group=new T.Group()
 const batches={}
 let seed=1329
 function random(){seed=seed*16807%2147483647;return seed/2147483647}
 function shape(kind,x,z,w,h,d,y,color,turn=0,tilt=0){
  const obj=new T.Object3D()
  obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(tilt,turn,0,"YXZ");obj.updateMatrix()
  if(night&&[0xffcb70,0xffdc83].includes(color))kind="glow"
  const key=kind
  const tile=city?key+':'+Math.floor(x/900)+':'+Math.floor(z/900):key
  ;(batches[tile]??=[]).push([obj.matrix,color])
 }
 function box(x,z,w,d,y,h,color,turn,tilt){shape('box',x,z,w,h,d,y+h/2,color,turn,tilt)}
 const tools={box,shape,random,night}
 if(typeof city==='function')city(tools);else if(city){terrain(three,group,true,bitmaps)(true,true);addModels(group,generate)}else{hybridFER(group,tools)}
 const basics={...houseRoofs(T),spire:new T.ConeGeometry(1,1,8),round:new T.CylinderGeometry(1,1,1,16),roof:new T.ConeGeometry(1,1,4),glow:new T.BoxGeometry(),box:new T.BoxGeometry(),leaf:new T.IcosahedronGeometry(.55,0),trunk:new T.CylinderGeometry(.36,.5,1,6)}
 for(const [tile,instances] of Object.entries(batches)){
  if(!instances.length)continue
  const kind=tile.split(":")[0]
  const mesh=new T.InstancedMesh(basics[kind],kind==="glow"?new T.MeshBasicMaterial():new T.MeshLambertMaterial({flatShading:true}),instances.length)
  instances.forEach(([matrix,color],i)=>{
   mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,new T.Color(color))
  })

  mesh.computeBoundingSphere()
  group.add(mesh)
 }
 scene.add(group)
 return group
}
const sun=new T.DirectionalLight(0xffebce,2.1)
sun.position.set(-80,110,63)
const ambient=new T.HemisphereLight(0xc8e9ff,0x927c97,1.58);scene.add(sun,ambient)
scene.fog=new T.FogExp2(0x0b2335,.000143)
const townYaw=Math.PI/2-.07444
const fer=generate(false)
let town=null

let renderer=null
function attach(surface){
 renderer=surface.getContext('webgl2',{antialias:true,alpha:true})&&new T.WebGLRenderer({canvas:surface,alpha:true,antialias:true})
}
if(canvas)attach(canvas)
let pickLandmark
function buildTown(bitmaps,three){
 town=generate(true,bitmaps,three)
 town.rotation.y=townYaw
 pickLandmark=null
}
let lastSize=''
const mix=(a,b,t)=>a+(b-a)*t
function render({args:[orbit,side,close,door,mobile,angle,step=-1],w,h,dpr,wall,pointer,video,view}){
 const result={pins:[]}
 if(!renderer&&!video)return {fallback:true}
 const aspect=w/h

 const size=[w,h].join()
 if(!video&&size!==lastSize){
  lastSize=size
  // About 3 million drawn pixels keeps retina and 1440p screens sharp while the orbit stays smooth.
  renderer.setPixelRatio(Math.min(2,dpr,Math.sqrt(3000000/(w*h))))
  renderer.setSize(w,h,false)
 }
 camera.aspect=aspect
 const campus=mobile?Math.max(425,285/aspect):Math.max(280,595/aspect)
 const cityDistance=(mobile?2350:1820)*1.15
 const distance=campus*Math.pow(mix(2750,cityDistance,orbit)/campus,1-close)*Math.pow(5/campus,door)
 camera.near=Math.max(.045,distance*.06)
 camera.far=Math.max(85,distance*3.4)
 scene.fog.density=.000138
 const start=townYaw+orbit*.44+angle
 const facade=.365
 const delta=Math.atan2(Math.sin(start-facade),Math.cos(start-facade))
 const align=(1-door)**2
 // Anchor the descent to the facade so it never unwinds a completed city orbit.
 const yaw=(facade+delta*(1-close))*align
 const pitch=mix(mix(1.56,.75,orbit),.61,close)*align
 const target=new T.Vector3(-17.7*(1-align),mix(2.44,9,align),28.45*(1-align))
 target.x+=12*close*align
 camera.position.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(distance).add(target)
 camera.lookAt(target)
 camera.fov=mix(38,360/Math.PI*Math.atan(4.65/11.6),door)
 ambient.color.set(0xc8e9ff).lerp(new T.Color(0xfffaff),door)
 ambient.groundColor.set(0x927c97).lerp(new T.Color(0xe5dbce),door)
 ambient.intensity=mix(1.58,2.1,door)
 sun.intensity=mix(2.1,1.45,door)
 if(step>=0)result.projection=walk(camera,fer.userData.hall,step,wall,h)
 camera.updateProjectionMatrix()
 camera.projectionMatrix.elements[8]=mobile?0:(.46-.09*(1-close))*side
 camera.projectionMatrix.elements[9]=mobile?(-.42-.15*close)*side:.04*side

 if(close>.9&&door<.1){
  camera.updateMatrixWorld()
  const points=[[-58,52,1],[-14,10,9],[34,17,-6],[78,18,24]]
  points.forEach(point=>{
   const v=new T.Vector3(...point).project(camera)
   result.pins.push([(1+v.x)*50,(1-v.y)*50-2])
  })
 }
 if(pointer&&town){
  pickLandmark??=landmarkPicker(town,fer)
  result.view=view
  result.landmark=pickLandmark(camera,pointer)
 }
 if(!video)renderer.render(scene,camera)
 return result
}
// The town and its terrain textures take most of the start-up, so FER can draw first.
if(images){
 // Geometry needs no pixels, so the town builds on stand-in images while the real ones decode.
 const slots=[new OffscreenCanvas(1,1),new OffscreenCanvas(1,1)]
 const textures=[]
 const three={...T,Texture:class extends T.Texture{
  constructor(image,...rest){
   super(image,...rest)
   if(slots.includes(image))textures.push(this)
  }
 }}
 let mapTextures=[]
 // Waiting for the downloads (not the decodes) lets decoding run alongside the town build.
 render.ready=Promise.resolve(gate)
  .then(()=>{
   buildTown(slots,three)
   // Drawing the stand-ins would fix the GPU texture at 1x1, so the town waits for its pixels.
   town.visible=false
  })
  .then(()=>images)
  .then(async bitmaps=>{
   mapTextures=textures.filter(texture=>slots.indexOf(texture.image)===0)
   for(const texture of textures){
    texture.image=bitmaps[slots.indexOf(texture.image)]
    texture.needsUpdate=true
    renderer?.initTexture(texture)
   }
   town.visible=true
   // A town built before the canvas arrived compiles on its first frame instead.
   if(renderer)await renderer.compileAsync(scene,camera)
  })
 // The full-size city texture replaces the small first one once it has decoded.
 render.upgraded=full&&Promise.all([render.ready,full]).then(([,bitmap])=>{
  for(const texture of mapTextures){
   texture.dispose()
   texture.image=bitmap
   texture.needsUpdate=true
  }
 })
}else{
 buildTown()
 render.ready=Promise.resolve()
}
render.attach=attach
return render
}

if(typeof document==='undefined'){
 // The page starts this worker before it has a canvas, so the terrain textures download and decode in the meantime.
 const download=src=>fetch(src).then(response=>{
  if(!response.ok)throw Error(response.status)
  return response.blob()
 })
 const decode=blob=>createImageBitmap(blob,{imageOrientation:'flipY'})
 const firstBlobs=Promise.all(['assets/zagreb-1024.webp',detail].map(download))
 const textures=firstBlobs.then(blobs=>Promise.all(blobs.map(decode)))
 const fullTexture=download(texture).then(decode)
 for(const promise of [textures,fullTexture])promise.catch(()=>{})
 const cityOptions={gate:firstBlobs,full:fullTexture}
 let render,latest,surface
 self.onmessage=async({data})=>{
  // City pages say so before the canvas exists, so the town builds while the page is still loading.
  if(data.warm){
   render??=makeCity(null,textures,cityOptions)
   return
  }
  if(data.canvas){
   surface=data.canvas
   const gl=data.canvas.getContext('webgl2',{antialias:true,alpha:true})
   const info=gl?.getExtension('WEBGL_debug_renderer_info')
   if(!gl||info&&/swiftshader|llvmpipe|software|basic render/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)))self.postMessage({software:true})
   if(render)render.attach(data.canvas)
   else render=makeCity(data.canvas,textures,cityOptions)
   render.upgraded?.then(()=>self.postMessage(render(latest)))
   if(data.city)await render.ready
   else render.ready.then(()=>self.postMessage(render(latest)))
  }
  latest=data
  const result=render(data)
  // The frame must be read before this task ends, while the drawing buffer still holds it.
  const shot=data.snapshot&&!result.fallback?surface.convertToBlob({type:'image/webp',quality:.95}):null
  self.postMessage(result)
  shot?.then(blob=>self.postMessage({snapshot:blob}),()=>{})
 }
 self.onunhandledrejection=()=>self.postMessage({fallback:true})
}else{
 window.makeCity=makeCity
}
