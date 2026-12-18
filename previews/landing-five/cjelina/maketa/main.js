import {finish} from './finish'
import * as T from 'three'
import {buildings} from './buildings'
import {grounds} from './grounds'
const root=document.querySelector('.fer-world'), stage=root.querySelector('.fer-stage')
const night=document.documentElement.classList.contains('dark')||document.body.classList.contains('atlas-night')
const canvas=stage.querySelector('canvas'),pins=[...stage.querySelectorAll('.fer-pin')]
const center=new T.Vector3(0,9,0)
let renderer,camera,scene,angle=.39,elevation=.57,zoom=1,dirty=false
function prepare(){
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true})
 if(!gl)return false
 renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true,preserveDrawingBuffer:true})
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFShadowMap
 renderer.shadowMap.autoUpdate=false
 renderer.shadowMap.needsUpdate=true
 scene=new T.Scene()
 camera=new T.OrthographicCamera(-1,1,1,-1,.1,700)
 const batches={glow:[],box:[],trunk:[],leaf:[]}
 let seed=1329
 function random(){seed=seed*16807%2147483647;return seed/2147483647}
 function shape(kind,x,z,w,h,d,y,color,turn=0,tilt=0){
  const obj=new T.Object3D()
  obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(tilt,turn,0);obj.updateMatrix()
  if(night&&[0xffcb70,0xffdc83].includes(color))kind="glow"
  batches[kind].push([obj.matrix,color])
 }
 function box(x,z,w,d,y,h,color,turn,tilt){shape('box',x,z,w,h,d,y+h/2,color,turn,tilt)}
 const tools={box,shape,random,night}
 grounds(tools);buildings(tools)
 finish(scene,night,batches.trunk)
 const basics={glow:new T.BoxGeometry(),box:new T.BoxGeometry(),leaf:new T.IcosahedronGeometry(.55,0),trunk:new T.CylinderGeometry(.36,.5,1,6)}
 for(const [kind,instances] of Object.entries(batches)){
  if(!instances.length)continue
  const mesh=new T.InstancedMesh(basics[kind],kind==="glow"?new T.MeshBasicMaterial():new T.MeshStandardMaterial({roughness:.89,flatShading:true}),instances.length)
  instances.forEach(([matrix,color],i)=>{
   mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,new T.Color(color))
  })
  mesh.castShadow=mesh.receiveShadow=true
  scene.add(mesh)
 }
 const sun=new T.DirectionalLight(night?0xaac7ff:0xfff3d9,night?1.15:2.48)
 sun.position.set(79,106,65)
 sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-120,right:120,top:120,bottom:-120,near:1,far:340})
 sun.shadow.mapSize.set(2048,2048)
 sun.shadow.bias=-.00015;sun.shadow.normalBias=.09
 scene.add(sun,new T.HemisphereLight(night?0xadcfff:0xe9f7ff,night?0x777990:0xe4ddca,night?.88:1.48))
 const rim=new T.DirectionalLight(night?0x81daca:0xffedd7,night?.54:.49)
 rim.position.set(-80,38,-60);scene.add(rim)
 canvas.addEventListener('webglcontextlost',event=>{
  event.preventDefault()
  root.querySelector('dialog[open]')?.close()
  root.classList.remove('live')
 })
 canvas.addEventListener('webglcontextrestored',()=>{
  root.classList.add('live')
  renderer.shadowMap.needsUpdate=true
  refresh()
 })
 root.classList.add('live')
 return true
}
function draw(){
 dirty=false
 if(!renderer)return
 const w=stage.clientWidth,h=stage.clientHeight
 if(!w||!h)return
 const ratio=Math.min(2,Math.max(1.3,devicePixelRatio))
 if(canvas.width!==Math.floor(w*ratio)||canvas.height!==Math.floor(h*ratio)){
  renderer.setPixelRatio(ratio)
  renderer.setSize(w,h,false)
 }
 const c=Math.cos(angle),s=Math.sin(angle),v=Math.sin(elevation),u=Math.cos(elevation)
 const half=Math.max(97*Math.abs(c)+65*Math.abs(s)+4,(v*(95*Math.abs(s)+64*Math.abs(c))+24)*w/h)/zoom
 camera.left=-half;camera.right=half;camera.top=half*h/w;camera.bottom=-camera.top
 camera.position.set(300*s*u,300*v,300*c*u).add(center)
 camera.lookAt(center);camera.updateProjectionMatrix()
 renderer.render(scene,camera)
 const used=[]
 for(const pin of pins){
  const point=new T.Vector3(...pin.dataset.xyz.split(',').map(Number)).project(camera)
  const x=(1+point.x)*w/2,y=(1-point.y)*h/2
  pin.hidden=x<0||x>w||y<0||y>h
  if(pin.hidden)continue
  const b=pin.offsetWidth/2
  const left=Math.max(b+2,Math.min(w-b-2,x))
  let top=y+(pin.dataset.entry?40:-(w<500?38:48))
  top=Math.min(h-15,Math.max(15,top))
  const choices=[0,-1,-2,-3,1,2,3,4,-4,5,-5].map(k=>top+k*30)
  top=choices.find(t=>t>=14&&t<=h-14&&Math.abs(t-y)>18&&!used.some(([a,prev,r])=>Math.abs(a-left)<r+b+4&&Math.abs(prev-t)<29))??top
  used.push([left,top,b])
  pin.style.left=left+'px';pin.style.top=top+'px'
  const stick=pin.firstElementChild
  stick.style.height=Math.hypot(y-top,x-left)+'px'
  stick.style.transform='rotate('+Math.atan2(left-x,y-top)+'rad)'
 }
}
function refresh(){if(!dirty){dirty=true;requestAnimationFrame(draw)}}
let drag
canvas.onpointerdown=e=>{
 if(!e.isPrimary)return
 drag=[e.clientX,e.clientY,angle,elevation];canvas.setPointerCapture(e.pointerId)
}
canvas.onpointermove=e=>{
 if(!drag||!e.isPrimary)return
 angle=drag[2]-(e.clientX-drag[0])*5/stage.clientWidth
 elevation=Math.min(1.43,Math.max(.14,drag[3]+(e.clientY-drag[1])*.006))
 refresh()
}
canvas.onlostpointercapture=()=>drag=null
root.addEventListener('click',e=>{
 const selected=e.target.closest('.fer-pin')
 if(selected){
  const [x,y,z]=selected.dataset.xyz.split(',').map(Number)
  center.set(x,y*.48,z)
  angle=selected.dataset.entry?.14:.59
  elevation=.39
  zoom=selected.dataset.entry?3.5:2.28
  refresh()
  return
 }
 const action=e.target.closest('button')?.dataset.view
 if(!action)return
 if(action==='home'||action==='top')center.set(0,9,0)
 if(action==='home'){angle=.39;elevation=.57;zoom=1}
 if(action==='left')angle-=Math.PI/6
 if(action==='right')angle+=Math.PI/6
 if(action==='plus')zoom=Math.min(4,zoom*1.25)
 if(action==='minus'){zoom=Math.max(.8,zoom/1.25);if(zoom<=1.1)center.set(0,9,0)}
 if(action==='top') {angle=0;elevation=1.56;zoom=1}
 if(action==='large'){
  const dialog=root.querySelector('dialog')
  if(dialog.open)dialog.close()
  else{dialog.append(stage,root.querySelector('.fer-tools'));dialog.showModal();root.querySelector('[data-view=large]').setAttribute('aria-label','Zatvori povećani prikaz')}
 }
 refresh()
})
root.querySelector('dialog').onclose=()=>{
 const dialog=root.querySelector('dialog')
 root.querySelector('[data-view=large]').setAttribute('aria-label','Povećaj prikaz')
 dialog.before(stage,dialog.querySelector('.fer-tools'))
 refresh()
}
const observer=new IntersectionObserver(entries=>{
 if(!entries.some(e=>e.isIntersecting))return
 observer.disconnect()
 if(!prepare())return
 new ResizeObserver(refresh).observe(stage)
 draw()
},{rootMargin:'400px'})
observer.observe(stage)
