const wallZ=12.6
const eye=2.44
const endDistance=5.8

export function walk(camera,hall,progress){
 const wall=document.querySelector('#videoWall')
 const t=Math.min(1,Math.max(0,progress))
 const ramp=.14
 const travelled=t<ramp?t*t/(2*ramp):t>1-ramp?1-ramp-(1-t)**2/(2*ramp):t-ramp/2
 const distance=20.85-(20.85-endDistance)*travelled/(1-ramp)
 camera.position.set(-17.7,eye,wallZ+distance)
 camera.rotation.set(0,0,0)
 camera.near=.035
 const height=2*endDistance*Math.tan(camera.fov*Math.PI/360)
 hall.frame.scale.set(height*wall.offsetWidth/innerHeight+.045,height*wall.offsetHeight/innerHeight+.045,.12)
 wall.style.setProperty('--projection',endDistance/distance)

}

export function buildHall(T,group){
 const scene=new T.Group()
 scene.position.set(-17.7,.68,wallZ)
 group.add(scene)
 const cube=new T.BoxGeometry(),round=new T.CylinderGeometry(.5,.5,1,32)
 const materials=new Map()
 function block(x,y,z,w,h,d,color,shape=cube){
  if(!materials.has(color))materials.set(color,new T.MeshLambertMaterial({color}))
  const mesh=new T.Mesh(shape,materials.get(color))
  mesh.position.set(x,y,z)
  mesh.scale.set(w,h,d)
  scene.add(mesh)
  return mesh
 }
 const frame=block(0,1.76,-.065,5.98,3.11,.12,0x151719)
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=128
 const ctx=canvas.getContext('2d')
 const wash=ctx.createRadialGradient(64,64,0,64,64,64)
 wash.addColorStop(0,'#0009')
 wash.addColorStop(.55,'#0004')
 wash.addColorStop(1,'#0000')
 ctx.fillStyle=wash
 ctx.fillRect(0,0,128,128)
 const shade=new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas),transparent:true,depthWrite:false})
 function shadow(x,z,w,d){
  const mesh=new T.Mesh(new T.PlaneGeometry(w,d),shade)
  mesh.rotation.x=-Math.PI/2
  mesh.position.set(x,.004,z)
  scene.add(mesh)
 }
 const stone=0xe6e1d8, steel=0x343b43
 block(0,1.79,-.56,7.6,3.58,.44,stone)
 for(const x of [-3.76,3.76])block(x,1.79,-.08,.24,3.58,.42,stone)
 block(0,1.78,-.24,7.26,3.56,.18,0x1c2229)
 block(0,3.49,-.02,7.6,.18,.84,0xd1d3d5)
 for(let i=-3;i<=3;i++){
  block(i*1.25,1.8,-.33,.012,3.6,.02,0x989893)
 }
 block(0,-.051,6.9,30,.1,17.6,0xbcbab7)
 for(let i=-12;i<=12;i++)block(i*1.2,-.002,7,.007,.004,17.4,0x8e8d8a)
 for(let i=0;i<27;i++)block(0,-.002,i*.6,30,.004,.006,0x989796)
 shadow(0,0,12,1.15)
 block(0,3.65,7.8,30,.14,15.8,0xa0a5ac)
 for(let i=0;i<143;i++)block(0,3.575,i*.11,30,.012,.008,0x747983)
 const glow=new T.MeshBasicMaterial({color:0xffffff})
 for(let z=.42;z<15.7;z+=2.35){
  for(const x of [-9,-6,-3,-1.45,1.45,3,6,9]){
   if(z<1&&Math.abs(x)===3)continue
   block(x,3.56,z,.34,.03,.34,steel,round)
   block(x,3.538,z,.31,.016,.31,0xffffff,round).material=glow
  }
 }
 for(const s of [-1,1]){
  for(const z of [6.6,11.85]){
   const x=s*6.92
   block(x,1.8,z,.61,3.6,.61,stone)
   block(x,.015,z,.93,.03,.93,0x64666a)
   block(x,3.55,z,.72,.07,.72,steel)
   shadow(x,z,2.4,2.4)
  }
  for(const [offset,z] of [[3.39,.87],[6.1,7.4]]){
   const x=s*offset
   shadow(x,z,2.4,1.5)
   block(x,1.06,z,.89,.047,.89,0xe9e5db,round)
   block(x,.55,z,.083,1.04,.083,steel,round)
   block(x,.028,z,.57,.047,.57,steel,round)
  }
 }
 for(const side of [-1,1]){
  staircase((x,...args)=>block(side*x,...args),steel)
  block(side*3.76,2.94,.18,.22,.46,.18,0x141820)
 }
 for(const s of [-1,1]){
  block(s*1.92,1.51,14.4,.08,3.02,2.7,0x35404a)
  for(let i=0;i<34;i++)block(s*1.87,1.5,13+i*.08,.025,3,.019,0x1d2831)
  for(const z of [13,15.7]){
   block(s*1.16,1.5,z,.055,3,.095,steel)
   block(s*1.54,1.48,z,.74,.042,.09,steel)
   block(s*1.54,.06,z,.74,.09,.09,steel)
  }
 }
 for(const z of [13,15.7]){
  block(0,2.97,z,3.86,.19,.16,0x1b232a)
  block(0,2.87,z,.31,.05,.12,steel)
 }
 for(const z of [13.5,15.1])block(0,2.994,z,.32,.022,.32,0xffffff,round).material=glow
 block(0,3.07,14.35,3.84,.12,2.75,0xc1c4cb)
 block(0,.01,14.4,3.8,.02,3.9,0x383a40)
 for(let i=0;i<78;i++)block(0,.022,12.5+i*.05,3.8,.004,.014,0x171f25)
 // Batch static fixtures while keeping the responsive screen independently resizable.
 for(const shape of [cube,round]){
  const fixtures=scene.children.filter(m=>m!==frame&&m.geometry===shape&&m.material.isMeshLambertMaterial)
  const batch=new T.InstancedMesh(shape,new T.MeshLambertMaterial(),fixtures.length)
  fixtures.forEach((mesh,i)=>{
   mesh.updateMatrix()
   batch.setMatrixAt(i,mesh.matrix)
   batch.setColorAt(i,mesh.material.color)
   scene.remove(mesh)
  })
  scene.add(batch)
 }
 return {frame,scene}
}

function staircase(block,steel){
 const wall=0xebeae5
 for(let i=0;i<38;i++)block(3.82+i*.1,1.78,-5.15,.016,3.56,.024,0x897e70)
 block(10.47,1.8,-.25,6.1,3.6,.34,wall)
 block(5.58,1.78,-5.24,4.2,3.56,.16,0xbaa98c)
 block(7.5,1.8,-2.62,.16,3.6,5.1,wall)
 block(3.77,1.8,-2.62,.22,3.6,5.1,wall)
 block(5.59,.005,-2.54,3.74,.02,5.24,0x5b5753)
 block(5.59,1.82,-4.24,3.73,.14,1.7,steel)
 for(const side of [-1,1]){
  const x=5.59+side*.9
  block(x,1.78-side*.855,-1.86,.19,.16,3.54,0x191b1d).rotation.x=side*.539
  for(let i=0;i<11;i++){
   const y=1.89-side*i*.171,z=-3.29+i*.286
   block(x,y,z,1.66,.074,.30,0x202327)
   for(const edge of [-.79,.79]){
    block(x+edge,y+.45,z,.023,.9,.023,steel)
    for(const dy of [.4,.91])block(x+edge,y+dy,z,.036,.036,.337,steel).rotation.x=side*.539
   }
  }
 }
}
