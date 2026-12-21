// The goal screen shows the Earth in the Tema map style, and leaving it toward Tema is one zoom that lands on that map.
const croatia={lon:16.4,lat:44.48}
// Sharper maps for the parts the zoom passes through: west, south, east, north in degrees.
const earthLevels=[['assets/earth-europe.webp',[-12,28,44,64]],['assets/earth-croatia.webp',[12,41,21,47.5]]]
const earthShader=`#version 300 es
precision highp float;
uniform vec2 res;
uniform vec2 center;
uniform float focal,distance,textured,stars,dpr;
uniform mat3 turn;
uniform sampler2D world,europe,croatia;
uniform vec4 europeBox,croatiaBox;
uniform vec3 glow;
out vec4 color;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float texelsPerPixel(sampler2D map,vec2 du,vec2 dv){
 vec2 size=vec2(textureSize(map,0));
 return max(length(du*size),length(dv*size));
}
// Land, the distances in screen pixels to the nearest coast and border, and how much coast glow the texture can still hold.
// Sampled distances run up to a third of a texel long next to a line, so that much counts as on it.
vec4 outline(sampler2D map,vec2 uv,vec2 du,vec2 dv){
 vec3 t=textureGrad(map,uv,du,dv).rgb;
 vec2 away=1.-t.gb;
 vec2 distance=(max(away*4.-.3,0.)+step(.99,away)*1e3)/max(texelsPerPixel(map,du,dv),1e-4);
 return vec4(t.r,distance,1.-smoothstep(.5,.95,away.x));
}
// A sharper level takes over inside its box once it is no longer squeezed below screen pixels.
vec4 refine(vec4 map,sampler2D level,vec4 box,vec2 deg,vec2 du,vec2 dv){
 vec2 local=(deg-box.xy)/(box.zw-box.xy);
 if(any(lessThan(local,vec2(0)))||any(greaterThan(local,vec2(1))))return map;
 vec2 scale=vec2(360,180)/(box.zw-box.xy);
 vec2 edge=min(local,1.-local);
 float weight=smoothstep(0.,.06,min(edge.x,edge.y))*(1.-smoothstep(1.4,2.4,texelsPerPixel(level,du*scale,dv*scale)));
 if(weight<=0.)return map;
 return mix(map,outline(level,vec2(local.x,1.-local.y),du*scale,dv*scale),weight);
}
void main(){
 vec2 pixel=gl_FragCoord.xy;
 vec3 dir=normalize(vec3((pixel-vec2(center.x,res.y-center.y))/focal,-1.));
 vec3 eye=vec3(0,0,distance);
 float b=dot(eye,dir),c=dot(eye,eye)-1.,h=b*b-c;
 vec2 cell=floor(pixel/(2.*dpr));
 float star=step(.9975,hash(cell))*hash(cell+3.1);
 vec3 rgb=vec3(star*stars*.9);
 float miss=sqrt(max(dot(eye,eye)-b*b,0.));
 // Pixels on the silhouette blend the surface with space, so the edge stays smooth.
 float cover=clamp(.5+(1.-miss)/max(fwidth(miss),1e-5),0.,1.);
 rgb+=glow*exp(-(max(miss,1.)-1.)*28.)*.85*(1.-cover);
 if(cover>0.&&b<0.){
  vec3 p=normalize(eye+dir*(-b-sqrt(max(h,0.))));
  vec3 e=turn*p;
  float lon=atan(e.x,e.z),lat=asin(clamp(e.y,-1.,1.));
  vec2 uv=vec2(lon/6.2831853+.5,.5-lat/3.1415927);
  // The texture wraps at the date line, so derivatives come from whichever seam is farther away.
  vec2 wrapped=vec2(fract(uv.x+.5)-.5,uv.y);
  vec2 du=dFdx(uv),dv=dFdy(uv),wu=dFdx(wrapped),wv=dFdy(wrapped);
  if(abs(wu.x)+abs(wv.x)<abs(du.x)+abs(dv.x)){du=wu;dv=wv;}
  vec2 deg=vec2(degrees(lon),degrees(lat));
  vec4 map=outline(world,uv,du,dv);
  map=refine(map,europe,europeBox,deg,du,dv);
  map=refine(map,croatia,croatiaBox,deg,du,dv);
  vec3 normal=normalize(p);
  float facing=max(dot(normal,-dir),0.);
  float rim=pow(1.-facing,3.);
  // Colours of the Tema map: dark green land, a bright coast with a soft halo, faint borders.
  vec3 ground=mix(vec3(.016,.027,.022),vec3(.047,.106,.063),map.x);
  float coast=1.-smoothstep(.35,1.15,map.y);
  float halo=exp(-map.y/3.)*.3*map.w;
  float border=(1.-smoothstep(.2,.95,map.z))*.36*map.x;
  vec3 lines=vec3(.58,1.,.5)*(coast*.85+halo)+vec3(.51,.93,.47)*border;
  rgb=mix(rgb,(ground+lines*textured)*(.55+.45*facing)+glow*rim*.9,cover);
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
 for(const name of ['res','center','focal','distance','textured','stars','dpr','turn','glow'])slots[name]=uniform(name)
 ;['world','europe','croatia'].forEach((name,unit)=>gl.uniform1i(uniform(name),unit))
 gl.uniform4f(uniform('europeBox'),...earthLevels[0][1])
 gl.uniform4f(uniform('croatiaBox'),...earthLevels[1][1])
 gl.uniform3f(slots.glow,.27,.87,.19)
 for(const unit of [0,1,2]){
  gl.activeTexture(gl.TEXTURE0+unit)
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([8,18,13,255]))
 }
 return {gl,slots}
}
// Where the whole Earth sits on the goal screen; the title sparks fly into this circle.
function earthDisc(){
 const width=innerWidth,height=innerHeight
 const narrow=matchMedia('(max-width:800px),(max-aspect-ratio:1/1)').matches
 return {
  x:narrow?width/2:width*.29,
  y:narrow?height*.3:height*.52,
  radius:narrow?Math.min(width*.4,height*.24):Math.min(height*.36,width*.25)
 }
}
function setupEarth(){
 const canvas=get('#earth')
 // Compiling the shader blocks the page for a moment, so it waits until the Earth is near.
 let earth,state=null,spin=0,loaded=0,fade=0,loading=null,images=null
 function upload(unit,image){
  const {gl}=earth
  gl.activeTexture(gl.TEXTURE0+unit)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image)
  gl.generateMipmap(gl.TEXTURE_2D)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,unit?gl.CLAMP_TO_EDGE:gl.REPEAT)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
  const sharp=gl.getExtension('EXT_texture_filter_anisotropic')
  if(sharp)gl.texParameterf(gl.TEXTURE_2D,sharp.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(sharp.MAX_TEXTURE_MAX_ANISOTROPY_EXT)))
 }
 function fetchImages(){
  images??=Promise.all(['assets/earth.webp',...earthLevels.map(([src])=>src)].map(src=>{
   // The pixels are distances, so they are decoded off the main thread without colour correction.
   return fetch(src).then(response=>response.blob()).then(blob=>createImageBitmap(blob,{colorSpaceConversion:'none',premultiplyAlpha:'none'}))
  }))
  return images
 }
 function prepare(){
  if(earth===undefined)earth=makeEarth(canvas)
  if(!earth||loading)return
  // One texture per frame keeps the hero animation smooth while they upload.
  loading=fetchImages().then(async maps=>{
   for(const [unit,image] of maps.entries()){
    await new Promise(requestAnimationFrame)
    upload(unit,image)
    image.close()
   }
   loaded=performance.now()
   schedule()
  }).catch(()=>{})
 }
 function view(q){
  const height=innerHeight
  const focal=height*1.6
  const {radius,...start}=earthDisc()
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
 let last=0,frame=0
 // One pending frame at most, so the texture load and the resting spin never run two loops.
 function schedule(){
  frame||=requestAnimationFrame(now=>{frame=0;animate(now)})
 }
 function animate(now=performance.now()){
  if(!state||state<=0||state>=1.95){last=0;return}
  const resting=state===1&&!locked&&!reduced.matches
  if(resting&&last)spin=(spin+Math.min(now-last,100)*.0012)%360
  last=resting?now:0
  render()
  if(resting||(loaded&&fade<1))schedule()
 }
 const idle=window.requestIdleCallback||setTimeout
 function warm(){
  fetchImages().catch(()=>{})
  if(Math.round(pos)<=1)prepare()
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
  if(q===1&&!wasResting){last=0;schedule()}
  render()
 }
}
