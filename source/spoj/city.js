import {eurotower} from '../prelet/neighbourhood'
import fit from './fit.json'
import {cathedral} from '../prelet/cathedral'
import {dolac} from '../prelet/dolac'
import {mark} from '../prelet/mark'
import {lotrscak} from '../prelet/lotrscak'
import {hnk} from '../prelet/hnk'
import {pavilion} from '../prelet/pavilion'
import {station} from '../prelet/station'
import {mestrovic} from '../prelet/mestrovic'
import {lisinski} from '../prelet/lisinski'
import {esplanade} from '../prelet/esplanade'
import {westin} from '../prelet/westin'
import {cibona} from '../prelet/cibona'
import {zagrep} from '../prelet/zagrep'
import {hoto} from '../prelet/hoto'
import {strojar} from '../prelet/strojar'
import {zgtower} from '../prelet/zgtower'
import {bridges} from '../prelet/bridges'

export function addModels(parent,generate){
 // The long axis of the Eurotower footprint runs 2.7 degrees east of south.
 const twin=generate(({box})=>eurotower((x,z,w,d,y,h,color)=>{
  const dx=(x-196)*1.18,dz=z-115
  box(-98.6+.047*dx-dz,234.6+dx+.047*dz,w*1.18,d,y,h,color,-Math.PI/2+.047)
 }))
 twin.userData.landmark='twin'
 parent.add(twin)
 for(const name of ['savski','hendrix','jadran','mladost','sloboda']){
  const bridge=generate(tools=>bridges(tools,name))
  bridge.userData.landmark=name
  parent.add(bridge)
 }
 const models={cathedral,dolac,mark,lotrscak,hnk,pavilion,station,mestrovic,lisinski,esplanade,westin,cibona,zagrep,hoto,strojar,zgtower}
 for(const [name,make] of Object.entries(models)){
  const group=generate(make)
  const [sx,sz,dx,dz,base]=fit.metrics[name]||[1,1,0,0,0]
  group.userData.landmark=name
  group.position.set(dx,-base-.08,dz)
  group.scale.set(sx,1,sz)
  parent.add(group)
 }
}
