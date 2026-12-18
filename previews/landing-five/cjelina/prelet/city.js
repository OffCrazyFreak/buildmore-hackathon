import {pavilion} from './pavilion'
import {lisinski} from './lisinski'
import {mestrovic} from './mestrovic'
import {dolac} from './dolac'
import {zagrep} from './zagrep'
import {cibona} from './cibona'
import {footprints,surface,trees} from './plan'
import {house} from './houses'
import {cathedral} from './cathedral'
import {mark} from './mark'
import {bridges} from './bridges'
import {landmarks} from './landmarks'
import {hnk} from './hnk'
import {station} from './station'

function ramp(x){
 const u=Math.max(0,Math.min(1,x))
 return u*u*(3-2*u)
}
function level(x,z){
 const kaptol=18*ramp((310-Math.abs(x-650))/195)*ramp((-z-1210)/185)
 const gradec=36*ramp((285-Math.abs(x-170))/210)*ramp((-z-1280)/210)
 const hills=ramp((-z-1780)/1200)*(135+75*Math.sin(x*.006)*Math.cos(z*.004))
 return Math.max(kaptol,gradec,hills)-1.2*ramp((400-Math.max(Math.abs(x),Math.abs(z)))/60)
}
export function terrain(T,group){
 const geometry=new T.PlaneGeometry(8192,8192,256,256)
 geometry.rotateX(-Math.PI/2)
 const p=geometry.attributes.position
 for(let i=0;i<p.count;i++)p.setY(i,level(p.getX(i),p.getZ(i)))
 geometry.computeVertexNormals()
 const texture=new T.TextureLoader().load(surface)
 texture.colorSpace=T.SRGBColorSpace
 texture.anisotropy=2
 group.add(new T.Mesh(geometry,new T.MeshLambertMaterial({map:texture})))
}
export function zagreb(tools){
 for(const [x,z] of trees){
  const h=7+tools.random()*10
  tools.shape('leaf',x,z,h*.82,h,h*.82,level(x,z)+h*.4,tools.random()<.5?0x487759:0x639152)
 }
 for(const [x,z,w,d,h,angle,style] of footprints){
  const y=level(x,z)
  const base=y>0?Math.max(-1,y-Math.min(18,d*.4)):-1.3
  house(tools,x,z,w,d,h+y-base,base,angle,['historic','villa','modern'][style])
 }
 for(const make of [cathedral,pavilion,lisinski,mestrovic,dolac,zagrep,cibona,mark,bridges,landmarks,hnk,station])make(tools)
}
