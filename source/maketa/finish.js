import * as T from 'three'
export function finish(scene,night,instances){
 const source=document.createElement('canvas')
 source.width=1840;source.height=1210
 const ctx=source.getContext('2d')
 ctx.translate(920,605);ctx.scale(10,10)
 function contact(x,z,w,d,r,opacity){
  ctx.fillStyle='rgba(12,28,32,'+opacity/7+')'
  for(let i=1;i<=7;i++){
   const k=i*r/7
   ctx.beginPath();ctx.roundRect(x-w/2-k,z-d/2-k,w+2*k,d+2*k,k);ctx.fill()
  }
 }
 for(const [x,z,w,d] of [[-72,0,15.45,53],[-25,0,48,68],[17,0,18.4,53],[43,0,11,91],[75,0,12,91],[-70,-39,12,20],...[0,24,-20.5].map(z=>[59,z,21,10])]){
  contact(x,z,w,d,4,.32);contact(x,z,w,d,1,.43)
 }
 for(const [matrix] of instances){
  const [x,,z]=matrix.elements.slice(12)
  const size=matrix.elements[5]
  contact(x,z,.3,.3,size*.48,.44)
 }
 if(night){
  function light(x,z,r){
   const g=ctx.createRadialGradient(x,z,0,x,z,r)
   g.addColorStop(0,'rgba(255,200,94,.85)');g.addColorStop(1,'rgba(255,175,48,0)')
   ctx.fillStyle=g;ctx.fillRect(x-r,z-r,2*r,2*r)
  }
  for(const x of [-44,-34,-16,-6])light(x,39.2,6)
  for(const x of [-56,3,32])for(const z of [-15,15])light(x,z,5)
  for(const z of [-19,0,22])light(83,z,5)
 }
 const texture=new T.CanvasTexture(source)
 texture.colorSpace=T.SRGBColorSpace
 const ground=new T.Mesh(new T.PlaneGeometry(184,121),new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false}))
 ground.rotation.x=-Math.PI/2;ground.position.y=.125;scene.add(ground)
}
