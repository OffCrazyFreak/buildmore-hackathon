// The nave and the southern palace wing share the same 12 degree bearing.
export function cathedral({shape}) {
 const bearing=-12*Math.PI/180, cos=Math.cos(bearing), sin=Math.sin(bearing)
 const stone=0xe6d7bc, trim=0xfff1d5, slate=0x456372, glass=0x344c61
 const copper=0x539584, ochre=0xc66a40, gold=0xffcb70, brick=0xb99875
 function place(kind,x,z,w,d,y,h,color,turn=0){
  shape(kind,650+x*cos+z*sin,-1510-x*sin+z*cos,w,h,d,18+y+h/2,color,bearing+turn)
 }
 function wall(...parts){place('box',...parts)}
 function gable(...parts){place('gable',...parts)}
 function drum(x,z,r,y,h,color){place('round',x,z,r,r,y,h,color)}
 function point(x,z,r,y,h,color){place('spire',x,z,r,r,y,h,color,Math.PI/8)}
 function cross(x,z,y,h){
  wall(x,z,.39,.39,y,h,gold)
  wall(x,z,.5,1.9,y+h*.63,.33,gold)
 }
 function belfry(sign){
  const x=-32.7,z=sign*13.8
  wall(x,z,12,12,0,45,stone)
  for(const level of [10,23,34,44])wall(x,z,13,13,level,.86,trim)
  for(const a of [-1,1]){
   for(const b of [-1,1]){
    const u=x+a*5.7,v=z+b*5.7
    wall(u,v,1.5,1.5,0,49,trim)
    point(u,v,1.24,49,7,stone)
   }
   for(const level of [13,26,36]){
    wall(x-6.12,z+a*1.83,.38,1.65,level,6.3,glass)
    wall(x+a*1.83,z+sign*6.12,1.65,.38,level,6.3,glass)
   }
  }
  // An open lantern below the spire makes the two upper stages legible in silhouette.
  drum(x,z,5.18,45,20,glass)
  for(let i=0;i<8;i++){
   const yaw=i*Math.PI/4,u=x+5.25*Math.cos(yaw),v=z-5.25*Math.sin(yaw)
   wall(u,v,1.27,1.52,45,22,trim,yaw)
   point(u,v,1.08,67,6,stone)
  }
  for(const h of [46,58,65])drum(x,z,6.33,h,1.3,stone)
  point(x,z,6.1,66.3,38.9,slate)
  cross(x,z,105.2,sign>0?3:2.96)
 }
 // West doors, tracery and nave.
 wall(-11,0,55,34,0,25,stone)
 gable(-11,0,55.25,35.6,25,17.5,copper)
 wall(-38.8,0,1.5,15,0,24,trim)
 gable(-38.8,0,1.5,15,24,16.9,stone)
 for(const s of [-1,1]){
  wall(-39.7,s*1.5,.5,2.77,0,7,0x674832)
  wall(-40.1,s*3.77,1.36,1.13,0,10,trim)
  point(-40.1,s*3.77,1,10,4,stone)
 }
 gable(-40,0,1.16,7.36,7,5,trim)
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6
  wall(-39.65,2.34*Math.cos(a),.44,1.3,16+2.34*Math.sin(a),1.25,glass)
 }
 wall(-39.66,0,.49,2.3,17.54,2.4,glass)
 cross(-38.8,0,40.5,3.8)
 for(const sign of [-1,1]){
  belfry(sign)
  for(let i=0;i<5;i++){
   const x=-24+i*8
   wall(x,sign*19.8,1.69,6.6,0,25.9,trim)
   point(x,sign*21,1.15,25.9,5,stone)
   wall(x+4,sign*17.12,3.7,.54,6,15,glass)
   wall(x+4,sign*17.5,.5,.5,6,15,trim)
  }
  drum(14,sign*11,6.6,0,20,stone)
  point(14,sign*11,7.19,20,8,copper)
 }
 // Projecting polygonal sanctuary and apses.
 wall(23,0,13,16,0,24,stone)
 gable(23,0,13,17.3,24,11,copper)
 drum(29,0,8.52,0,23.8,stone)
 point(29,0,9.25,23.8,11,copper)
 for(let i=-2;i<=2;i++){
  const a=i*Math.PI/5
  wall(29+8.54*Math.cos(a),-8.54*Math.sin(a),.52,2.8,6,14,glass,a)
 }
 // Fortifications, archbishop's residence and west square.
 function wing(x,z,w,d,h,yaw=0){
  wall(x,z,w,d,0,h,stone,yaw)
  gable(x,z,w+.36,d+.85,h,4.7,ochre,yaw)
  for(let j=3;j<w-2;j+=5){
   const u=j-w/2,v=d/2+.1
   wall(x+u*Math.cos(yaw)+v*Math.sin(yaw),z-u*Math.sin(yaw)+v*Math.cos(yaw),1.9,.37,h-5,3,glass,yaw)
  }
 }
 wing(0,43,107,14,13)
 wing(55,9,65,11,12,1.47)
 wing(33,-31,52,5,8,-.21)
 wing(-16,-37,46,3.7,7)
 wing(-24,-51,45,10,12,.04)
 for(const [x,z,r,h] of [[-53,43,6.3,14],[1,48,6.2,16],[52,42,6.5,14],[58,-24,5.6,12],[7,-37,5,10],[-39,-37,5,10]]){
  drum(x,z,r,0,h,brick)
  drum(x,z,r+.29,h,.83,trim)
  point(x,z,r+.67,h+.83,6.7,x===1?copper:ochre)
 }
 drum(-64,0,6.1,0,.72,trim)
 drum(-64,0,4,.72,.26,0x77acaf)
 drum(-64,0,.86,.98,8.6,stone)
 point(-64,0,1.29,9.58,2.85,gold)
}
