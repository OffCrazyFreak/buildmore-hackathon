// Savska frontage and the railway-side wedge meet at the 11-storey link.
export function hoto({box,shape}){
 const yaw=-.431,c=Math.cos(yaw),s=Math.sin(yaw)
 const glass=0x456f84,tint=0x709aa9,trim=0xc4cdcc
 function slab(u,v,w,d,y,h,color){
  box(-598.3+c*u+s*v,-85.7-s*u+c*v,w,d,y,h,color,yaw)
 }
 function curve(y,h,r,color){
  shape('round',-598.3-24*s,-85.7-24*c,r,h,r,y+h/2,color)
 }
 slab(0,3.7,14,55.4,0,4.2,glass)
 slab(.4,3.7,15.8,55.4,4.2,59.7,tint)
 curve(0,63.8,7.3,glass)
 for(let i=0;i<16;i++){
  const y=4.2+i*3.73
  slab(.4,3.7,16,55.6,y,.68,trim)
  curve(y+.03,.61,7.43,trim)
 }
 for(let j=0;j<=18;j++)slab(8.35,-23+j*3,.18,.17,4.2,59.7,trim)
 slab(0,3.7,15.9,55.5,63.9,.6,trim)
 slab(-11.2,-4,7.4,15,0,43.6,glass)
 for(let j=0;j<12;j++){
  const w=(j+1)*21.5/12
  slab(-14.9-w/2,-13+(j+.5)*3.75,w,3.75,0,44.1,tint)
  slab(-14.9-w,-13+(j+.5)*3.75,.22,3.76,43.8,.62,trim)
 }
 for(let j=0;j<11;j++)slab(-25.65,32,21.5,.4,3.7+j*3.71,.67,trim)
}
