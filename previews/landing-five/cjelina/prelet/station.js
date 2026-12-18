// The Tomislav Square facade runs 4.5 degrees north of east.
export function station({shape}) {
 const yaw=.078, c=Math.cos(yaw), s=Math.sin(yaw)
 const stone=0xffe6ba, trim=0xfff4d8, clay=0x9c4635, glass=0x314858, metal=0x48515a
 function part(kind,x,z,w,d,y,h,color,turn=0){
  shape(kind,587+x*c+z*s,-410-x*s+z*c,w,h,d,y+h/2,color,yaw+turn)
 }
 function wall(...args){part('box',...args)}
 function pavilion(x,z,w,d,h,rise){
  wall(x,z,w,d,0,h-.6,stone)
  wall(x,z,w+.45,d+.45,h-.6,.6,trim)
  part('hip',x,z,w+.2,d+.2,h,rise,clay,0)
 }
 function arch(x,z,w,base,h){
  wall(x,z,w,.16,base,h-w*.35,glass)
  wall(x,z,w*.73,.15,base+h-w*.35,w*.35,glass)
 }
 for(const sign of [-1,1]){
  const end=sign*72.4
  pavilion(sign*37.8,0,54.4,17,11,3.8)
  pavilion(end,-.65,14.8,21,15,4.6)
  pavilion(sign*86.65,5,13.7,6,5.1,1.9)
  wall(sign*37.8,-8.65,54.4,.46,6.35,.47,trim)
  for(let i=0;i<14;i++){
   const x=sign*(12.55+i*3.88)
   arch(x,-8.56,2,0,5.6)
   wall(x,-8.56,1.45,.16,7.77,1.8,glass)
   wall(x,8.56,2.4,.16,1,4,glass)
  }
  for(const dx of [-4.3,0,4.3]){
   arch(end+dx,-11.2,1.72,.35,5.2)
   arch(end+dx,-11.2,1.55,7.8,3.3)
  }
  for(const dx of [-6.9,6.9])wall(end+dx,-11.35,.78,.62,0,15.9,trim)
  wall(end,-.65,8.6,3,18.75,.65,metal)
 }
 pavilion(0,-4,21.2,25,20,5.4)
 for(const x of [-4.6,0,4.6]){
  arch(x,-16.56,2.85,0,5.65)
  arch(x,-16.56,3,8.1,8.35)
  wall(x,-16.7,.15,.18,8.1,8.35,metal)
  wall(x,-16.7,3,.18,12.85,.18,metal)
 }
 for(const x of [-9.9,-7.2,7.2,9.9]){
  wall(x,-16.74,.72,.75,0,21.25,trim)
  part('spire',x,-16.74,.46,.46,21.25,1.64,trim)
 }
 wall(0,-16.86,21.7,.84,6.65,.54,trim)
 wall(0,-16.86,21.7,.84,17.26,.6,trim)
 part('gable',0,-16.92,1.36,15,17.86,2.9,trim,Math.PI/2)
 wall(0,-4,12.6,2.8,24.83,.78,metal)
}
