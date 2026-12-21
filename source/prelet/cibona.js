// The local footprint follows the surveyed 23 m envelope. The four crown
// setbacks end at 92 m, followed by a 13 m radio mast.
export function cibona({box,shape}){
 const x=-598,z=-241,steel=0x203446,glass=0x396388,trim=0x7994ac
 function cylinder(r,bottom,h,color){
  shape('round',x,z,r,h,r,bottom+h/2,color)
 }
 function storeys(radius,base,count){
  const pitch=3.4,height=pitch*count
  cylinder(radius-.12,base,height,glass)
  for(let i=0;i<count;i++){
   cylinder(radius,base+i*pitch+.08,.51,steel)
  }
  for(let i=0;i<16;i++){
   const yaw=i*Math.PI/8
   box(x+Math.sin(yaw)*(radius-.06),z+Math.cos(yaw)*(radius-.06),
    .21,.14,base+.04,height-.08,steel,yaw)
  }
 }
 cylinder(10.45,0,6.1,steel)
 for(let i=0;i<16;i++){
  const a=i*Math.PI/8
  box(x+10.82*Math.sin(a),z+10.82*Math.cos(a),.58,.65,0,5.64,trim,a)
 }
 cylinder(11.48,5.57,.51,steel)
 storeys(11.48,6.1,21)
 storeys(10.52,77.5,2)
 storeys(9.46,84.3,1)
 storeys(8.35,87.7,1)
 cylinder(7.14,91.1,.9,steel)
 cylinder(.64,92,3.8,trim)
 cylinder(.24,95.8,8.85,steel)
 cylinder(.31,104.65,.35,0xfb644b)
}
