// The six-storey hotel encloses a courtyard. Local north faces Mihanovićeva.
export function esplanade({shape}){
 const yaw=.034,c=Math.cos(yaw),s=Math.sin(yaw)
 const stone=0xe6c79c,trim=0xffeed4,roof=0x657472,glass=0x344c5c
 function part(kind,x,z,w,d,y,h,color,turn=0){
  shape(kind,366.45+x*c+z*s,-472.95+z*c-x*s,w,h,d,y+h/2,color,yaw+turn)
 }
 function wall(...args){part('box',...args)}
 for(const sign of [-1,1]){
  const z=sign*17.4,x=sign*24.5
  wall(0,z,60,10.6,0,21,stone)
  wall(x,0,11,24.2,0,21,stone)
  for(const height of [5,17.4,21]){
   wall(0,z,60.6,11.1,height,.35,trim)
   wall(x,0,11.6,23.7,height,.35,trim)
  }
  part('hip',0,z,60.3,11,21.36,5.6,roof)
  part('gable',x,0,34.8,11.2,21.36,5.4,roof,Math.PI/2)
  for(let i=-6;i<=6;i++){
   for(let j=0;j<5;j++){
    wall(i*4.25,sign*22.71,1.65,.18,1.2+j*4,2.52,glass)
   }
   wall(i*4.25,sign*21.42,1.45,1.9,21.38,2.12,trim)
   wall(i*4.25,sign*22.4,.93,.12,21.59,1.49,glass)
  }
  for(let j=0;j<5;j++)for(let i=-4;i<=4;i++){
   wall(sign*30.02,i*4.7,.18,1.7,1.2+j*4,2.52,glass)
  }
 }
 wall(0,-5,37.9,13.9,0,10,trim)
 wall(0,-5,33,10.8,10,1,0xbacaca)
 part('gable',0,21.3,3.8,19.5,21.39,4.3,trim,Math.PI/2)
 for(let i=-2;i<=2;i++)wall(i*4.25+2,22.94,.56,.67,5.35,12.05,trim)
 wall(0,-23,14,2.2,4.35,.49,0x40595a)
}
