import * as T from 'three'
import {buildings} from './buildings'
import {neighbourhood} from './neighbourhood'
import {grounds} from '../maketa/grounds'
import {houseRoofs} from './houses'
import {entrance,lights} from './entrance'
import {zagreb,terrain} from './city'
const canvas=document.querySelector('#world'),night=true
const scene=new T.Scene(),camera=new T.PerspectiveCamera(38,1,.25,9000)
function generate(city){
 const group=new T.Group()
 const batches={}
 let seed=1329
 function random(){seed=seed*16807%2147483647;return seed/2147483647}
 function shape(kind,x,z,w,h,d,y,color,turn=0,tilt=0){
  const obj=new T.Object3D()
  obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(tilt,turn,0,"YXZ");obj.updateMatrix()
  if(night&&[0xffcb70,0xffdc83].includes(color))kind="glow"
  // Window frames and cornices project to less than a pixel in the wide shot.
  const detail=city?(h<2.8&&Math.max(w,d)<65)||Math.max(w,d,h)<4:Math.max(w,d,h)<6||(Math.min(w,d,h)<.5&&Math.max(w,d)<30)
  const key=kind+(detail?':detail':':solid')
  const tile=city?key+':'+Math.floor(x/900)+':'+Math.floor(z/900):key
  ;(batches[tile]??=[]).push([obj.matrix,color])
 }
 function box(x,z,w,d,y,h,color,turn,tilt){shape('box',x,z,w,h,d,y+h/2,color,turn,tilt)}
 const tools={box,shape,random,night}
 if(city){terrain(T,group);zagreb(tools)}else{entrance(tools);lights(T,group);neighbourhood(tools);grounds(tools);buildings(tools)}
 const basics={...houseRoofs(T),spire:new T.ConeGeometry(1,1,8),round:new T.CylinderGeometry(1,1,1,16),roof:new T.ConeGeometry(1,1,4),glow:new T.BoxGeometry(),box:new T.BoxGeometry(),leaf:new T.IcosahedronGeometry(.55,0),trunk:new T.CylinderGeometry(.36,.5,1,6)}
 for(const [tile,instances] of Object.entries(batches)){
  if(!instances.length)continue
  const kind=tile.split(":")[0]
  const mesh=new T.InstancedMesh(basics[kind],kind==="glow"?new T.MeshBasicMaterial():new T.MeshLambertMaterial({flatShading:true}),instances.length)
  instances.forEach(([matrix,color],i)=>{
   mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,new T.Color(color))
  })
  mesh.userData.detail=tile.includes(':detail')
  mesh.computeBoundingSphere()
  group.add(mesh)
 }
 scene.add(group)
 return group
}
const sun=new T.DirectionalLight(0xffebce,2.1)
sun.position.set(-80,110,63)
scene.add(sun,new T.HemisphereLight(0xc8e9ff,0x927c97,1.58))
scene.fog=new T.FogExp2(0x0b2335,.000143)
const town=generate(true),fer=generate(false)
town.rotation.y=Math.PI/2-.07444

const renderer=canvas.getContext('webgl2',{antialias:true,alpha:true})&&new T.WebGLRenderer({canvas,alpha:true,antialias:true})
let lastSize=''
const mix=(a,b,t)=>a+(b-a)*t
window.fly=function(orbit,side,close,door,mobile,angle){
 if(!renderer){canvas.className='fallback';return}
 const w=innerWidth,h=innerHeight,aspect=w/h

 const size=[w,h].join()
 if(size!==lastSize){
  lastSize=size
  renderer.setPixelRatio(Math.min(1.5,devicePixelRatio,1680/w))
  renderer.setSize(w,h,false)
  camera.aspect=aspect
 }
 const campus=mobile?Math.max(470,320/aspect):Math.max(290,632/aspect)
 const pull=Math.min(1,orbit*1.35)
 const approach=pull*pull*(3-2*pull)
 const distance=campus*Math.pow((460+3050*approach)/campus,1-close)*Math.pow(8/campus,Math.min(1,door/.74))
 camera.near=Math.max(.045,distance*.06)
 camera.far=Math.max(85,distance*3.4)
 scene.fog.density=mix(.00116,.000138,approach)
 const start=mix(-.83,.42,orbit)+angle*orbit
 const delta=Math.atan2(Math.sin(.365-start),Math.cos(.365-start))
 const align=Math.max(0,1-door/.71)
 const yaw=(start+delta*close)*align
 const pitch=mix(mix(.39,.54,orbit),.61,close)*align
 const target=new T.Vector3(-22.3*(1-align),mix(2.26,9,align),34*(1-align)-16*Math.max(0,(door-.74)/.26))
 const focus=new T.Vector3(650,67,-1510).applyAxisAngle(new T.Vector3(0,1,0),town.rotation.y)
 target.lerp(focus,1-approach)
 camera.position.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(distance).add(target)
 camera.lookAt(target)
 camera.updateProjectionMatrix()
 camera.projectionMatrix.elements[8]=mobile?0:.46*side
 camera.projectionMatrix.elements[9]=mobile?-.57*side:.04*side
 town.visible=door<.25
 const ferDistance=camera.position.length()
 for(const mesh of fer.children)if(mesh.userData.detail)mesh.visible=ferDistance<1400
 for(const mesh of town.children)if(mesh.userData.detail)mesh.visible=distance<1550

 const pins=document.querySelectorAll('#pins b')
 if(close>.9){
  camera.updateMatrixWorld()
  const points=[[-72,48,1],[-25,12,12],[17,17,-5],[59,18,16]]
  points.forEach((point,i)=>{
   const v=new T.Vector3(...point).project(camera)
   pins[i].style.left=(1+v.x)*50+'%'
   pins[i].style.top='calc('+(1-v.y)*50+'% - 2vh)'
  })
 }
 renderer.render(scene,camera)
}
