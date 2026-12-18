// The two exhibition wings share the east-west ridge of the 1897 footprint.
export function pavilion({shape}){
 const bearing=.024,cos=Math.cos(bearing),sin=Math.sin(bearing)
 const ochre=0xf5bd48,stone=0xffe6ae,bronze=0x45675f,glass=0x91c1c5,shade=0x354552
 function part(kind,x,z,w,d,y,h,color,turn=0,tilt=0){
  shape(kind,575+x*cos+z*sin,-678-x*sin+z*cos,w,h,d,y+h/2,color,bearing+turn,tilt)
 }
 const wall=(...args)=>part('box',...args)
 wall(0,0,20,16,0,11.4,ochre)
 wall(0,0,20.5,16.4,11.4,.62,stone)
 for(const s of [-1,1]){
  const x=s*18.35
  wall(x,0,16.7,12.3,0,9.45,ochre)
  wall(x,0,17,12.7,0,1.15,stone)
  wall(x,0,17.2,12.9,9.45,.55,stone)
  part('gable',x,0,17.1,12.75,10,3.55,bronze)
  part('gable',x,0,14.4,5.1,12.23,1.52,glass)
  for(const side of [-1,1]){
   for(let i=0;i<5;i++){
    wall(x-7.9+3.95*i,side*6.21,.68,.44,1.15,8.3,stone)
    if(i<4)wall(x-5.925+3.95*i,side*6.17,2.4,.16,2.1,4.95,0xcb8a37)
   }
   wall(s*9.3,side*7.4,1.14,1.12,12,2.6,stone)
   wall(s*9.3,side*7.4,1.42,1.4,14.6,.41,bronze)
  }
  const w=s<0?17:15
  wall(0,s*10.9,w,5.8,0,10.6,ochre)
  wall(0,s*10.9,w+.3,6,10.6,.55,stone)
  part('hip',0,s*11,w+.1,6.1,11.15,2.4,bronze)
  wall(0,s*14.35,10,1.1,0,9.6,stone)
  wall(0,s*14.95,4.5,.18,0,6.6,shade)
  for(const u of [-4,-2.5,2.5,4])wall(u,s*15,.57,.45,0,8.6,0xffefc9)
  part('gable',0,s*14.43,10.6,1.7,9.6,2.6,stone,Math.PI/2)
  part('round',0,s*15.25,1.03,.42,8,2.06,bronze)
 }
 function drum(r,y,h,c){part('round',0,0,r,r,y,h,c)}
 drum(7.7,12.02,1.6,ochre)
 drum(7.95,13.62,.45,bronze)
 drum(7.2,14.07,2.72,shade)
 for(let i=0;i<16;i++){
  const a=i*Math.PI/8
  wall(7.21*Math.sin(a),7.21*Math.cos(a),.44,.45,14.07,2.72,stone,a)
 }
 drum(7.68,16.79,.52,bronze)
 // Three courses of glazing with radial metal ribs.
 const rings=[[7.4,17.31],[6.75,19.5],[4.8,21.6],[1.8,22.64]]
 for(let j=1;j<rings.length;j++){
  const [a,y]=rings[j-1],[b,v]=rings[j]
  const radius=(a+b)/2,tilt=Math.atan2(v-y,a-b),span=Math.hypot(a-b,v-y)
  for(let i=0;i<16;i++){
   const angle=i*Math.PI/8
   wall(radius*Math.sin(angle),radius*Math.cos(angle),a*.399,span,.5*(y+v)-.09,.18,glass,angle,tilt)
   wall(radius*Math.sin(angle),radius*Math.cos(angle),.13,span,.5*(y+v)-.14,.42,bronze,angle,tilt)
  }
 }
 drum(1.86,22.64,.72,bronze)
 drum(1.29,23.36,1.37,glass)
 part('spire',0,0,1.65,1.65,24.73,1.9,bronze)
}
