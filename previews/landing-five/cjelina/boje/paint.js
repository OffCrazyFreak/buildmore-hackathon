import {styles,trees} from './places'
const tags=Uint8Array.from(atob(styles),c=>c.charCodeAt(0))
const plaster=[0xe8cda5,0xe9b881,0xe5ccae,0xf2dda9,0xc0c8b7,0xddb698,0xf3dfc5]
const clay=[0x9d4732,0xbc5f43,0xac5137,0xb86a4c,0x966053,0xc76c42]
const cement=[0xaab8bc,0xc8cbc0,0x8d9fa3,0xbac2be,0x788e98]
export function paintBlock(T,id,path,h,source=null){
 const offset=source?tags.length:id*7
 const x=path[0].x,z=path[0].y
 const seed=Math.abs(Math.sin(id*123.543+x+z)*17838)|0
 function tint(i,palette){
  const rgb=tags[i]*65536+tags[i+1]*256+tags[i+2]
  return new T.Color(rgb||palette[seed%palette.length]).toArray()
 }
 const tile=!source?.flat&&(tags[offset]===1||(!tags[offset]&&h<27&&(z< -320||h<12)&&seed%5!==0))
 const glass=!tile&&h>30
 const wall=source?.colour?new T.Color(source.colour).toArray():tint(offset+1,glass||source?.concrete?cement:plaster)
 const roof=source?.roof?new T.Color(source.roof).toArray():tint(offset+4,tile?clay:cement)
 const floors=source?.levels??Math.max(1,Math.round(h/3.45))
 return {wall,roof,floors,kind:tile?1:2,facade:glass?4:tile?3:5}
}
function repeat(T,type){
 const c=typeof document==='undefined'?new OffscreenCanvas(1,1):document.createElement('canvas')
 c.width=c.height=512
 const ctx=c.getContext('2d')
 function rect(x,y,w,h,fill){ctx.fillStyle=fill;ctx.fillRect(x,y,w,h)}
 rect(0,0,512,512,'white')
 const pane=['#577086','#7d9dad','#435c73','#516879','#a4bed0','#39546b','#648494','#ffdc99']
 for(let y=0;y<512;y+=128)for(let x=0;x<512;x+=64){
  const i=x/64,j=y/128
  const gap=type===3?15:type===4?2:6
  const glass=pane[(i*3+j*5+i*j)%8]
  const top=type===4?8:26
  rect(x,y,64,5,'#c6c1b2')
  rect(x+gap-2,y+top-3,68-2*gap,93-top,'#bdb7ad')
  rect(x+gap,y+top,64-2*gap,88-top,glass)
  rect(x+31,y+top,2,88-top,'#c5ced0')
  rect(x+gap,y+top+16,64-2*gap,2,'#b3c1c3')
  rect(x+gap-3,y+89,70-2*gap,4,'#e1e4dc')
  if(type===4)rect(x+1,y+94,62,34,'#708da1')
 }
 const map=new T.CanvasTexture(c)
 map.colorSpace=T.SRGBColorSpace
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.anisotropy=4
 return map
}
export function paintWalls(T,shader){
 shader.vertexShader='attribute vec3 panel; attribute vec3 tint; varying vec3 vPanel; varying vec3 vTint;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
  #include <begin_vertex>
  vPanel=panel; vTint=tint;
 `)
 for(const kind of [3,4,5])shader.uniforms['walls'+kind]={value:repeat(T,kind)}
 shader.fragmentShader='uniform sampler2D walls3,walls4,walls5; varying vec3 vPanel; varying vec3 vTint;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
  vec2 p=vPanel.xy;
  vec3 tone=vTint;
  if(vPanel.z>2.5){
   vec3 facade=vPanel.z<3.5?texture2D(walls3,p).rgb:vPanel.z<4.5?texture2D(walls4,p).rgb:texture2D(walls5,p).rgb;
   tone=facade*mix(vec3(1.),tone,smoothstep(.35,.9,facade.r));
  }else{
   vec2 f=p*(vPanel.z<1.5?vec2(2.,3.):vec2(.18,.18));
   vec2 aa=fwidth(f);
   vec2 line=1.-smoothstep(vec2(.01),vec2(.055)+aa,abs(fract(f)-.5));
   tone*=1.-.24*max(line.x,line.y)*(1.-smoothstep(.15,.55,max(aa.x,aa.y)));
  }
  diffuseColor.rgb=tone;
 `)
}
export function parkShader(shader){
 shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
  vec3 col=diffuseColor.rgb;
  float park=smoothstep(.06,.14,col.g-col.r)*smoothstep(.038,.1,col.g-col.b);
  float water=smoothstep(.035,.14,col.b-col.g);
  float road=smoothstep(.55,.84,col.r);
  col=mix(col,vec3(.29,.335,.365),road*.91);
  col=mix(col,vec3(.045,.32,.49),water*.75);
  diffuseColor.rgb=mix(col,vec3(.175,.385,.137)*(.6+col.g),park);
 `)
}
export function canopy(T){
 const group=new T.Group()
 const colors=[0x47754f,0x679453,0x799e58,0x336d54,0x488358]
 const model=new T.IcosahedronGeometry(1,0)
 const paint=new T.MeshLambertMaterial({flatShading:true})
 const matrix=new T.Matrix4(),bins=new Map()
 for(let i=0;i<trees.length;i+=2){
  const x=trees[i],z=trees[i+1]
  if(i%4&&Math.hypot(x,z)>1500)continue
  const key=Math.floor(x/500)+':'+Math.floor(z/500)
  if(!bins.has(key))bins.set(key,[])
  bins.get(key).push([x,z,i])
 }
 for(const items of bins.values()){
  const mesh=new T.InstancedMesh(model,paint,items.length)
  items.forEach(([x,z,id],j)=>{
   const r=2.8+Math.abs(Math.sin(id*4.77))*3.2
   mesh.setMatrixAt(j,matrix.makeScale(r,1.4*r,r).setPosition(x,r*1.14,z))
   mesh.setColorAt(j,new T.Color(colors[id%5]))
  })
  group.add(mesh)
 }
 return group
}
