import * as T from 'three'
import {paintBlock,paintWalls} from '../boje/paint'
import plots from './footprints.json'
import parking from './parking.json'
import {entrance,lights} from '../prelet/entrance'

function facade(code){
 const canvas=document.createElement('canvas')
 canvas.width=1024;canvas.height=512
 const ctx=canvas.getContext('2d')
 function rect(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
 const tower=code==='C'
 rect(0,0,1024,512,tower?'#efe0b3':'#ece9dd')
 for(let j=0;j<4;j++)for(let i=0;i<8;i++){
  const x=i*128,y=j*128
  const gap=tower?2:11
  rect(x,y,128,6,'#faf9ef')
  rect(x,y+6,128,4,'#959e9f')
  rect(x+gap,y+13,128-2*gap,78,'#364550')
  for(let k=0;k<2;k++){
   const lit=(i*17+j*7+k*19)%13<3
   rect(x+gap+4+k*(62-gap),y+18,57-gap,66,lit?'#ffd389':['#55778c','#85a2ac','#486878'][(i+j+k)%3])
  }
  rect(x+gap,y+29,128-2*gap,3,'#334753')
  rect(x,y+91,128,6,'#bdc1bb')
 }
 const map=new T.CanvasTexture(canvas)
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=4
 return new T.MeshLambertMaterial({map,side:T.DoubleSide})
}
// Shared OpenFreeMap shader uses world coordinates for roofs and local repeats for windows.
function paintedMesh(geometry,material,style,wall){
 const pos=geometry.attributes.position,uv=geometry.attributes.uv
 const panel=[],tint=[]
 for(let i=0;i<pos.count;i++){
  if(wall)panel.push(uv.getX(i),uv.getY(i),style.facade)
  else panel.push(pos.getX(i),pos.getZ(i),style.kind)
  tint.push(...(wall?style.wall:style.roof))
 }
 geometry.setAttribute('panel',new T.Float32BufferAttribute(panel,3))
 geometry.setAttribute('tint',new T.Float32BufferAttribute(tint,3))
 return new T.Mesh(geometry,material)
}
export function surface(group,rings,y,color,style,material){
 const paths=rings.map(r=>r.map(([x,z])=>new T.Vector2(x,z)))
 const faces=T.ShapeUtils.triangulateShape(paths[0],paths.slice(1))
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(paths.flat().flatMap(v=>[v.x,y,v.y]),3))
 geometry.setIndex(faces.flatMap(([a,b,c])=>[c,b,a]))
 geometry.computeVertexNormals()
 group.add(style?paintedMesh(geometry,material,style,false):new T.Mesh(geometry,new T.MeshLambertMaterial({color,side:T.DoubleSide})))
}
export function walls(group,rings,h,code,material,style){
 const vertices=[],uv=[]
 const floors=style?.floors??(code==='C'?13:Math.max(1,Math.round(h/4)))
 function panel(x,z,u,v,base,top){
  const n=Math.max(1,Math.round(Math.hypot(u-x,v-z)/(style?(style.facade===3?3.3:2.55):code==='C'?3.2:3.6)))/8
  const a=base/h*floors/4,b=top/h*floors/4
  vertices.push(x,base,z,u,base,v,u,top,v,x,base,z,u,top,v,x,top,z)
  uv.push(0,a,n,a,n,b,0,a,n,b,0,b)
 }
 for(const path of rings)path.forEach(([x,z],i)=>{
  const [u,v]=path[(i+1)%path.length]
  if(code==='B'&&z>28&&v>28){
   const at=a=>z+(v-z)*(a-x)/(u-x)
   panel(x,z,-15.8,at(-15.8),-.45,h)
   panel(-15.8,at(-15.8),-19.6,at(-19.6),3.7,h)
   panel(-19.6,at(-19.6),u,v,-.45,h)
  }else panel(x,z,u,v,-.45,h)
 })
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geometry.computeVertexNormals()
 group.add(style?paintedMesh(geometry,material,style,true):new T.Mesh(geometry,material))
}
function lot(group,{box,random}){
 for(const path of parking)surface(group,[path],-.28,0x758289)
 function row(x,z,n,turn=0){
  const s=Math.sin(turn),c=Math.cos(turn)
  for(let i=0;i<n;i++){
   const u=x+i*2.6*s,v=z+i*2.6*c
   box(u,v,4.7,.1,-.25,.04,0xf5ebca,turn)
   if(i===n-1||random()<.29)continue
   const color=[0xbac7cd,0x304660,0xb04737,0x3e5962,0xf1ede5][Math.floor(random()*5)]
   box(u+s*1.3,v+c*1.3,4.2,1.8,-.23,.86,color,turn)
   box(u+s*1.3,v+c*1.3,2.4,1.68,.64,.59,0x405063,turn)
   box(u+s*1.3,v+c*1.3,1.9,1.59,1.23,.08,color,turn)
  }
 }
 for(const x of [-35,-21,-5,12,26])row(x,39,9)
 row(17.5,-36.5,14,Math.PI/2)
 box(-17.7,32.2,5,7.8,-.24,.92,0xbdb7a5)
 for(let i=0;i<5;i++)box(-17.7,36.3+i*.36,5,.36,-.26,.8-i*.16,0xd7d8d1)
 for(const x of [-19.68,-15.72])box(x,28.83,.18,.72,.68,3.2,0x354854)
 box(-17.7,29.3,5.6,2.4,3.85,.22,0x425968)
}
// OSM tags in the Zagreb extract. Flat roof surfaces follow the tile geometry.
const campusTags={
 A:{levels:4,concrete:true,colour:'#d3c2b0'},B:{levels:2},
 C:{levels:13,concrete:true,colour:'#d3c2b0',roof:'grey'},D:{levels:4,concrete:true,colour:'#d3c2b0'}
}
export function campus(group,tools,mode='styled'){
 const styled=mode==='styled',painted=mode==='painted'
 const shared=new T.MeshLambertMaterial({side:T.DoubleSide,flatShading:true})
 shared.onBeforeCompile=shader=>paintWalls(T,shader)
 const {box}=tools
 const plain=new T.MeshLambertMaterial({color:0xc2cdd0,side:T.DoubleSide})
 const normal=styled&&facade('A'),tower=styled&&facade('C')
 for(const [id,[h,,paths]] of plots.entries()){
  const code=(styled||painted)&&({8:'B',16:paths[0][0][0]>50?'D':'A',50:'C'})[h]
  const rings=paths.slice()
  const style=painted?paintBlock(T,id,[new T.Vector2(...paths[0][0])],h,{flat:true,...campusTags[code]}):null
  if(styled&&code==='D')for(const z of [-17,6])rings.push([[66,z],[87,z],[87,z+14],[66,z+14]])
  walls(group,rings,h,code,painted?shared:!code?plain:code==='C'?tower:normal,style)
  surface(group,rings,h,code?0xa9b3b4:0xeee9dd,style,shared)
  if(styled&&code)for(const path of rings)path.forEach(([x,z],i)=>{
   const [u,v]=path[(i+1)%path.length]
   box((x+u)/2,(z+v)/2,Math.hypot(u-x,v-z),.34,h,.36,0xe9e9de,Math.atan2(z-v,u-x))
  })
 }
 if(mode==='raw')return
 lot(group,tools)
 box(-17.7,18.1,3.85,1.1,.69,3.02,0x735547)
 entrance({box:(x,z,...args)=>box(x+4.6,z-5.55,...args)})
 const sign=new T.Group()
 lights(T,sign);sign.position.set(14.2,2.5,3.2);group.add(sign)
 if(painted)return
 for(const x of [-29,-3])for(let i=0;i<5;i++)box(x,-32+i*12,10,9.5,8.05,.2,0x394e64)
 for(const x of [60,93])for(let i=0;i<8;i++)box(x,-33+11*i,9,10,16.05,.23,0x405368)
 for(let i=0;i<12;i++)box(34,-20+4*i,16,.21,16.03,.15,0xe1e5df)
 box(-58,3,5,38,50.02,1.5,0x738794)
}
