import * as T from 'three'
import plots from '../tlocrt/footprints.json'
import {walls,surface} from '../tlocrt/fer'
import {buildHall} from './hall'
import {lights} from '../prelet/entrance'
import {parking} from './parking'
const ivory=0xeeeae0,white=0xf9f7f0,frame=0x344452,steel=0x829198
function facade({box,random},path,h,code){
 const floors={C:12,D:4,A:4,B:2}[code]||1
 const tower=code==='C'
 const floor=tower?47/12:h/floors
 path.forEach(([x,z],i)=>{
  const [u,v]=path[(i+1)%path.length]
  const len=Math.hypot(u-x,v-z),yaw=Math.atan2(z-v,u-x)
  function bar(offset,w,y,height,d,c){
   const t=.5+offset/len
   box(x+(u-x)*t,z+(v-z)*t,w,d,y,height,c,yaw)
  }
  bar(0,len,h,.28,.35,white)
  if(code==='B'&&v>28&&z>28)return
  if(len<2)return
  if(tower){
   bar(0,len,47,2.7,.3,frame)
   bar(0,len,49.7,.35,.55,white)
  }
  if((tower||code==='A')&&Math.abs(u-x)>Math.abs(v-z)){
   for(let j=1;j<floors;j++)bar(0,len,j*floor,.035,.15,0xbdc1c1)
   return
  }
  const pitch=tower?1.54:code==='A'?1.86:3.58
  const n=Math.max(1,Math.floor((len-.6)/pitch))
  const step=(len-.55)/n
  for(let f=0;f<floors;f++){
   const y=f*floor
   if(tower||code==='A'){
    bar(0,len-.28,y+.2,.93,.15,tower?0xffedb5:0xced3d5)
    bar(0,len-.32,y+1.16,floor-1.6,.18,frame)
    bar(0,len,y+floor-.28,.21,.46,white)
   }
   for(let k=0;k<n;k++){
    const p=(k-(n-1)/2)*step
    const light=random()<.14?0xffdc83:[0x537084,0x354e60,0x8c9da7,0x557483][Math.floor(random()*4)]
    if(tower||code==='A'){
     bar(p,step-.13,y+1.27,floor-1.82,.25,light)
     bar(p,step-.08,y+floor-.99,.076,.31,frame)
     if(random()<.18)bar(p,step-.13,y+floor-1.17,.57,.32,0xc3c6c1)
    }else{
     bar(p,step*.74,y+1.04,floor*.46,.21,frame)
     for(const side of [-1,1])bar(p+side*step*.175,step*.32,y+1.17,floor*.39,.27,light)
     bar(p,step*.78,y+.94,.12,.43,0xc4c7c7)
     if(random()<.16)bar(p,step*.735,y+1.4,floor*.37,.34,0xd1d2cb)
    }
   }
  }
 })
}
function rooftop({box},code){
 function array(x,z,w,d,y){
  box(x,z,w,d,y+.09,.12,0x78838a)
  const nx=Math.floor(w/1.65),nz=Math.floor(d/2.5)
  for(let a=0;a<nx;a++)for(let b=0;b<nz;b++){
   box(x+((a+.5)/nx-.5)*w,z+((b+.5)/nz-.5)*d,w/nx-.09,d/nz-.13,y+.44,.11,(a+b)%3?0x283e57:0x344961,0,.068)
  }
 }
 function vent(x,z,y){
  box(x,z,2.2,1.5,y,.75,0xe2e1d6)
  box(x,z,1.7,1.2,y+.76,.1,steel)
 }
 if(code==='C'){
  box(-58,3,5.3,36,50,1.15,steel)
  for(const z of [-14,3,20])array(-57,z,6,6,51.25)
 }
 if(code==='A')for(let j=0;j<20;j++)box(34,-21+j*2.52,17.4,.09,16,.14,0xb5bfc3)
 if(code==='B'){
  box(-13,-6,19,49,8,.95,ivory)
  array(-13,-6,17.5,46,9)
  for(const x of [-30,4]){
   for(const z of [-30,-14,2,18])array(x,z,10.6,12,8)
   for(const z of [-22,-6,10])vent(x,z,8)
  }
 }
 if(code==='D'){
  for(const x of [60,93]){
   for(const z of [-26,-4,18,40])array(x,z,9.8,19.5,16)
   for(const z of [-15,7,29])vent(x,z,16)
  }
  for(const z of [-21,2,25])array(76.5,z,20,7.5,16)
 }
}
export function hybridFER(group,tools){
 const {box}=tools
 parking(group,tools)
 for(const [h,,paths] of plots){
  const code=({8:'B',16:paths[0][0][0]>50?'D':'A',50:'C'})[h]
  const rings=paths.slice()
  if(code==='D'){
   rings[0]=[[53.85,47.46],[54.1,-39.77],[66,-39.77],[66,-25],[87,-25],[87,-39.75],[99.18,-39.75],[98.8,54.99],[87,54.99],[87,29],[66,29],[66,54.99],[54.13,54.99]]
   for(const z of [-17,6])rings.push([[66,z],[87,z],[87,z+14],[66,z+14]])
   for(const [z,d] of [[-32.3,14.6],[42,26]]){
    box(76.5,z,21,d,-.4,4.5,ivory)
    box(76.5,z,20.5,d-.5,4.11,.12,0x9ca5a7)
   }
  }
  walls(group,rings,h,code,new T.MeshLambertMaterial({color:code?ivory:0xaebbc1,side:T.DoubleSide}))
  surface(group,rings,h,code==='A'?0xe3e6e5:0xb6b8b2)
  if(code){
   for(const mesh of group.children.slice(-2))mesh.userData.campusLabel='FER · Zgrada '+code
   for(const path of rings)facade(tools,path,h,code)
   rooftop(tools,code)
  }
 }
 // The west facade steps back behind the colonnade, leaving the camera passage open.
 for(let i=0;i<32;i++){
  const x=-36.2+i*1.48,z=28.17+(x+37)*.0138
  box(x,z,1.45,.42,4.54,2.47,frame)
  box(x,z+.24,1.3,.09,4.76,1.98,0x253d4d)
  if(x> -21&&x< -14.5)continue
  box(x,z,1.44,.36,.63,3.14,i%7===0?0xffdc83:0x385669)
  box(x,z+.23,.07,.17,.56,3.3,steel)
 }
 for(const x of [-36,-30,-24,-20,-15.4,-9,-3,3,9])box(x,29.3,.38,.48,.55,3.58,white)
 box(-13,29,47.9,1.8,3.88,.56,white)
 box(-13,29,47.9,1.8,7.13,.91,white)
 group.userData.hall=buildHall(T,group)
 const sign=new T.Group()
 lights(T,sign);sign.position.set(14.2,2.65,3);group.add(sign)
}
