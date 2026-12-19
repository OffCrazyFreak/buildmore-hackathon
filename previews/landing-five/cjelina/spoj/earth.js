// The goal screen shows the Earth, and leaving it toward Tema is one zoom that lands where the Croatia map is drawn.
const croatia={lon:16.4,lat:44.48}
const patchBox=[12,41,21,47.5]
const earthShader=`#version 300 es
precision highp float;
uniform vec2 res;
uniform vec2 center;
uniform float focal,distance,textured,stars,dpr;
uniform mat3 turn;
uniform sampler2D world,detail;
uniform vec4 box;
uniform vec3 glow;
out vec4 color;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec3 pick(sampler2D map,vec2 uv,vec2 du,vec2 dv){return textureGrad(map,uv,du,dv).rgb;}
void main(){
 vec2 pixel=gl_FragCoord.xy;
 vec3 dir=normalize(vec3((pixel-vec2(center.x,res.y-center.y))/focal,-1.));
 vec3 eye=vec3(0,0,distance);
 float b=dot(eye,dir),c=dot(eye,eye)-1.,h=b*b-c;
 vec2 cell=floor(pixel/(2.*dpr));
 float star=step(.9975,hash(cell))*hash(cell+3.1);
 vec3 rgb=vec3(star*stars*.9);
 float miss=sqrt(max(dot(eye,eye)-b*b,0.));
 if(h>0.&&b<0.){
  vec3 p=eye+dir*(-b-sqrt(h));
  vec3 e=turn*p;
  float lon=atan(e.x,e.z),lat=asin(clamp(e.y,-1.,1.));
  vec2 uv=vec2(lon/6.2831853+.5,.5-lat/3.1415927);
  // The texture wraps at the date line, so derivatives come from whichever seam is farther away.
  vec2 wrapped=vec2(fract(uv.x+.5)-.5,uv.y);
  vec2 du=dFdx(uv),dv=dFdy(uv),wu=dFdx(wrapped),wv=dFdy(wrapped);
  if(abs(wu.x)+abs(wv.x)<abs(du.x)+abs(dv.x)){du=wu;dv=wv;}
  vec3 land=pick(world,uv,du,dv);
  vec2 deg=vec2(degrees(lon),degrees(lat));
  vec2 local=(deg-box.xy)/(box.zw-box.xy);
  if(all(greaterThan(local,vec2(0)))&&all(lessThan(local,vec2(1)))){
   vec2 edge=min(local,1.-local);
   float inside=smoothstep(0.,.08,min(edge.x,edge.y));
   vec2 scale=vec2(360,180)/(box.zw-box.xy);
   land=mix(land,pick(detail,vec2(local.x,1.-local.y),du*scale,dv*scale),inside);
  }
  vec3 normal=normalize(p);
  float light=.42+.58*max(dot(normal,normalize(vec3(-.55,.5,.67))),0.);
  float rim=pow(1.-max(dot(normal,-dir),0.),3.);
  vec3 bare=vec3(.03,.07,.05);
  rgb=mix(bare,land*light,textured)+glow*rim*.9;
 }else{
  float halo=exp(-(miss-1.)*28.)*step(1.,miss);
  rgb+=glow*halo*.85;
 }
 color=vec4(rgb,1);
}`
function makeEarth(canvas){
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'})
 if(!gl)return null
 function compile(type,source){
  const shader=gl.createShader(type)
  gl.shaderSource(shader,source)
  gl.compileShader(shader)
  return shader
 }
 const program=gl.createProgram()
 gl.attachShader(program,compile(gl.VERTEX_SHADER,'#version 300 es\nin vec2 at;void main(){gl_Position=vec4(at,0,1);}'))
 gl.attachShader(program,compile(gl.FRAGMENT_SHADER,earthShader))
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))return null
 gl.useProgram(program)
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
 gl.enableVertexAttribArray(0)
 gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0)
 const uniform=name=>gl.getUniformLocation(program,name)
 const slots={}
 for(const name of ['res','center','focal','distance','textured','stars','dpr','turn','world','detail','box','glow'])slots[name]=uniform(name)
 gl.uniform1i(slots.world,0)
 gl.uniform1i(slots.detail,1)
 gl.uniform4f(slots.box,...patchBox)
 gl.uniform3f(slots.glow,.27,.87,.19)
 for(const unit of [0,1]){
  gl.activeTexture(gl.TEXTURE0+unit)
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([8,18,13,255]))
 }
 return {gl,slots}
}
function setupEarth(){
 const canvas=get('#earth')
 // Compiling the shader blocks the page for a moment, so it waits until the Earth is near.
 let earth,state=null,spin=0,loaded=0,fade=0,loading=null,images=null
 function upload(unit,image){
  const {gl}=earth
  gl.activeTexture(gl.TEXTURE0+unit)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,image)
  gl.generateMipmap(gl.TEXTURE_2D)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,unit?gl.CLAMP_TO_EDGE:gl.REPEAT)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
  gl.texParameterf(gl.TEXTURE_2D,0x84FE,Math.min(8,gl.getParameter(0x84FF)||1))
 }
 function fetchImages(){
  images??=Promise.all(['assets/earth.webp','assets/earth-croatia.webp'].map(src=>{
   const image=new Image()
   image.src=src
   return image.decode().then(()=>image)
  }))
  return images
 }
 function prepare(){
  if(earth===undefined)earth=makeEarth(canvas)
  if(!earth||loading)return
  loading=fetchImages().then(([world,patch])=>{
   upload(0,world)
   upload(1,patch)
   loaded=performance.now()
   animate()
  }).catch(()=>{})
 }
 function view(q){
  const width=innerWidth,height=innerHeight
  const narrow=matchMedia('(max-width:800px),(max-aspect-ratio:1/1)').matches
  const focal=height*1.6
  const radius=narrow?Math.min(width*.4,height*.24):Math.min(height*.36,width*.25)
  const start={x:narrow?width/2:width*.29,y:narrow?height*.3:height*.52}
  const arrive=ease(q*1.4)
  const near=Math.sqrt(1+(focal/(radius*mix(.55,1,arrive)))**2)
  const t=Math.max(0,q-1)
  const zoom=ease(t/.55)
  // Scale at the end matches the Tema map: 90 map units per degree of longitude, Mercator at Croatia.
  const scale=90/Math.cos(croatia.lat*Math.PI/180)*(mapScale||1)*180/Math.PI
  const far=1+focal/scale
  const distance=1+Math.exp(mix(Math.log(near-1),Math.log(far-1),zoom))
  const turned=((spin-38)%360+540)%360-180
  const lon=croatia.lon+turned*(1-ease(t/.5))
  const lat=mix(22,croatia.lat,ease(t/.5))
  return {
   focal,distance,lon,lat,
   x:mix(start.x,mapX??start.x,zoom),
   y:mix(start.y,mapY??start.y,zoom),
   stars:1-ease(t/.35),
   opacity:ease((q-.2)/.7)*(1-ease((t-.5)/.4))
  }
 }
 function render(){
  if(!earth||!state)return
  const {gl,slots}=earth
  const ratio=Math.min(2,devicePixelRatio,Math.sqrt(3000000/(innerWidth*innerHeight)))
  const w=Math.round(innerWidth*ratio),h=Math.round(innerHeight*ratio)
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  gl.viewport(0,0,w,h)
  const v=view(state)
  fade=loaded?ease((performance.now()-loaded)/500):0
  const a=v.lon*Math.PI/180,b=-v.lat*Math.PI/180
  const ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b)
  // Camera space to Earth space: tilt by latitude, then turn by longitude.
  gl.uniformMatrix3fv(slots.turn,false,[ca,0,-sa,sa*sb,cb,ca*sb,sa*cb,-sb,ca*cb])
  gl.uniform2f(slots.res,w,h)
  gl.uniform2f(slots.center,v.x*ratio,v.y*ratio)
  gl.uniform1f(slots.focal,v.focal*ratio)
  gl.uniform1f(slots.distance,v.distance)
  gl.uniform1f(slots.textured,fade)
  gl.uniform1f(slots.stars,v.stars)
  gl.uniform1f(slots.dpr,ratio)
  gl.drawArrays(gl.TRIANGLES,0,3)
  show('#earth',v.opacity)
 }
 let last=0
 function animate(now=performance.now()){
  if(!state||state<=0||state>=1.95){last=0;return}
  const resting=state===1&&!locked&&!reduced.matches
  if(resting&&last)spin=(spin+Math.min(now-last,100)*.0012)%360
  last=resting?now:0
  render()
  if(resting||(loaded&&fade<1))requestAnimationFrame(animate)
 }
 const idle=window.requestIdleCallback||setTimeout
 function warm(){
  fetchImages().catch(()=>{})
  if(Math.round(pos)<=2)prepare()
 }
 if(document.readyState==='complete')idle(warm)
 else addEventListener('load',()=>idle(warm))
 return function drawEarth(q){
  if(q>0&&q<1.95)prepare()
  if(!earth||q<=0||q>=1.95){
   if(state)show('#earth',0)
   state=null
   return
  }
  const wasResting=state===1
  state=q
  if(q===1&&!wasResting){last=0;requestAnimationFrame(animate)}
  render()
 }
}
