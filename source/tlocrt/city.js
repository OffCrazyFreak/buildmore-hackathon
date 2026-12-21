import fit from '../spoj/fit.json'
const replaced=new Set(fit.skip)
import {paintBlock,paintWalls,parkShader,canopy} from '../boje/paint'
import {blocks, texture, detail} from './data'

// Heights and coordinates in the offline stream are in decimetres.
function buildingTiles(T) {
 const tiles=new Map()
 const stream=new Int16Array(Uint8Array.from(atob(blocks),c=>c.charCodeAt(0)).buffer)
 let i=0,id=0
 function ring(){
  const n=stream[i++],points=[]
  for(let j=0;j<n;j++)points.push(new T.Vector2(stream[i++]/10,stream[i++]/10))
  return points
 }
 while(i<stream.length){
  const high=stream[i++]/10,low=stream[i++]/10, count=stream[i++]
  const outer=ring(),holes=[]
  for(let r=1;r<count;r++)holes.push(ring())
  const key=(replaced.has(id)?'replace:':'')+Math.floor(outer[0].x/500)+':'+Math.floor(outer[0].y/500)
  if(!tiles.has(key))tiles.set(key,{positions:[],colors:[],indices:[],panels:[],tints:[]})
  const {positions,colors,indices,panels,tints}=tiles.get(key)
  const style=paintBlock(T,id++,outer,high-low)
  const base=positions.length/3
  const triangles=T.ShapeUtils.triangulateShape(outer,holes)
  for(const path of [outer,...holes]){
   for(const p of path){
    positions.push(p.x,high,p.y)
    panels.push(p.x,p.y,style.kind)
    tints.push(...style.roof)
    colors.push(.94,.91,.84)
   }
  }
  for(const [a,b,c] of triangles)indices.push(base+c,base+b,base+a)
  for(const path of [outer,...holes]){
   for(let j=0;j<path.length;j++){
    const a=path[j],b=path[(j+1)%path.length]
    const n=positions.length/3
    positions.push(a.x,low,a.y,b.x,low,b.y,b.x,high,b.y,a.x,high,a.y)
    colors.push(.38,.47,.54,.38,.47,.54,.8,.82,.8,.8,.82,.8)
    const u=Math.max(1,Math.round(a.distanceTo(b)/(style.facade===3?3.3:2.55)))/8
    const v=style.floors/4,k=style.facade
    panels.push(0,0,k,u,0,k,u,v,k,0,v,k)
    for(let j=0;j<4;j++)tints.push(...style.wall)
    indices.push(n,n+1,n+2,n,n+2,n+3)
   }
  }
 }
 return tiles
}

// Let the finite map blend into the same background as the gallery.
function edge(shader){
 shader.vertexShader='varying float border;\n'+shader.vertexShader.replace('#include <begin_vertex>', `
  #include <begin_vertex>
  border=smoothstep(2220.0,3000.0,length(position));
 `)
 shader.fragmentShader='varying float border;\n'+shader.fragmentShader.replace('#include <fog_fragment>', `
  #include <fog_fragment>
  gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.039,.121,.17),border);
 `)
}
export function terrain(T,group,painted=false,images){
 function load(i,source){
  if(!images)return new T.TextureLoader().load(source)
  const map=new T.Texture(images[i])
  map.flipY=false
  map.needsUpdate=true
  return map
 }
 const map=load(0,texture)
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=4
 const inset=load(1,detail)
 inset.colorSpace=T.SRGBColorSpace
 inset.anisotropy=4
 const base=new T.MeshBasicMaterial({map})
 base.onBeforeCompile=shader=>{
  edge(shader)
  shader.uniforms.nearMap={value:inset}
  shader.fragmentShader='uniform sampler2D nearMap;\n'+shader.fragmentShader.replace('#include <map_fragment>', `
   #include <map_fragment>
   vec2 local=(vMapUv-.5)*12.;
   float blend=1.-smoothstep(.42,.5,max(abs(local.x),abs(local.y)));
   diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(nearMap,local+.5).rgb,blend);
  `)
 }
 const green=base.clone()
 green.onBeforeCompile=shader=>{base.onBeforeCompile(shader);parkShader(shader)}
 const ground=new T.Mesh(new T.PlaneGeometry(6144,6144,48,48),base)
 ground.rotation.x=-Math.PI/2
 ground.position.y=-.45
 group.add(ground)
 const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true})
 material.onBeforeCompile=edge
 const paintedMaterial=material.clone()
 paintedMaterial.onBeforeCompile=shader=>{edge(shader);paintWalls(T,shader)}
 const grove=canopy(T)
 group.add(grove)
 const buildings=[]
 for(const [key,{positions,colors,indices,panels,tints}] of buildingTiles(T)){
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geometry.setAttribute('panel',new T.Float32BufferAttribute(panels,3))
  geometry.setAttribute('tint',new T.Float32BufferAttribute(tints,3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  const mesh=new T.Mesh(geometry,material)
  mesh.userData.replace=key.startsWith("replace:")
  buildings.push(mesh)
  group.add(mesh)
 }
 function setPaint(on,hybrid=false){
  ground.material=on?green:base
  grove.visible=on
  for(const mesh of buildings){
   mesh.material=on?paintedMaterial:material
   mesh.visible=!hybrid||!mesh.userData.replace
  }
 }
 setPaint(painted)
 return setPaint
}
