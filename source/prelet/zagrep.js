// The two curved wings follow the different east and west outlines of Savska 41.
export function zagrep({box}) {
 const stone=0xefe9dc, window=0x699e99, spandrel=0x2a5557, roof=0x66767b
 function facade(x1,z1,x2,z2,width,floors,side,offset) {
  const x=(x1+x2)/2, z=(z1+z2)/2
  const length=Math.hypot(x2-x1,z2-z1)
  const yaw=Math.atan2(x2-x1,z2-z1)
  const sin=Math.sin(yaw),cos=Math.cos(yaw)
  const h=floors*3.54
  function slab(a,b,w,d,y,height,col) {
   box(x+a*cos+b*sin,z+b*cos-a*sin,w,d,y,height,col,yaw)
  }
  slab(0,0,width,length+.45,0,h,stone)
  slab(0,0,width-.8,length-.65,h,.35,roof)
  slab(0,0,width+.38,length+.25,h-.65,.58,stone)
  for(const s of side?[side]:[-1,1]){
   const edge=s*width/2
   slab(edge,0,.24,length-.32,.45,h-1.42,window)
   for(let i=1;i<floors;i++){
    slab(edge+s*.145,0,.12,length-.35,i*3.54,1.05,spandrel)
   }
   const columns=Math.round(length/2.42)
   for(let i=0;i<columns;i++){
    slab(edge+s*.235,length*((i+.5)/columns-.5),.31,.45,.12,h-.72,stone)
   }
  }
  if(offset)slab(0,0,width*.56,length*.36,h+.35,1.55,0x939fa1)
 }
 facade(-682.5,261.9,-682.3,318.5,10.2,26,0,false)
 function wing(points,side,floors) {
  for(let i=1;i<points.length;i++){
   facade(...points[i-1],...points[i],7.9,floors,side,i===2)
  }
 }
 box(-688.1,285,4.7,44,0,73.75,spandrel)
 box(-676.45,296,4.2,38,0,66.65,spandrel)
 wing([[-693.65,257.6],[-690.13,276.8],[-691.45,296.5],[-698.57,318.9]],-1,21)
 wing([[-667.25,268.2],[-671.82,284.5],[-672.9,305.6],[-669.98,324.9]],1,19)
 box(-682.4,289,7.35,27,92.4,2.2,0xb5bdb9)
 box(-682.4,290,.8,.8,94.6,15.4,0x536069)
}
