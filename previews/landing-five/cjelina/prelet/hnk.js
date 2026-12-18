// The entrance faces north. The stage house stands behind the circular auditorium.
export function hnk({shape}) {
 const ochre=0xf5b742, light=0xffd475, limestone=0xffefc6, window=0x385065
 const copper=0x66ac98, slate=0x344951, bronze=0x56766a
 function piece(kind,x,z,w,d,y,h,color,yaw=0) {
  shape(kind,-93+x,-938+z,w,h,d,y+h/2,color,yaw)
 }
 function wall(...a){piece('box',...a)}
 function drum(x,z,r,y,h,c){piece('round',x,z,r,r,y,h,c)}
 function roof(x,z,w,d,y,h,c){piece('hip',x,z,w,d,y,h,c)}
 wall(0,2,38,65,0,13.4,ochre)
 for(const y of [1,5.3,12.9])wall(0,2,38.7,65.6,y,.44,limestone)
 for(const s of [-1,1]){
  for(let i=0;i<14;i++){
   const z=-26+i*4.4
   wall(s*19,z,.45,2,1.8,2.7,window)
   wall(s*19,z,.46,1.9,6.6,4.1,window)
   wall(s*19.35,z+1.5,.55,.58,5.8,7,limestone)
  }
  for(const z of [-18,3,26]){
   wall(s*19,z,5,6.2,0,13.6,light)
   wall(s*21.5,z,.24,2.1,6.5,4.4,window)
   roof(s*19,z,5.7,7,13.6,3,slate)
  }
  roof(s*16,6,6.2,43,13.4,3.8,slate)
 }
 roof(0,29,39,12,13.4,4.8,slate)
 roof(0,29,15,12.4,14,5.7,copper)
 wall(0,11,26,23,13.4,9.1,light)
 wall(0,11,27,24,21.9,.7,limestone)
 roof(0,11,27,24,22.6,5.2,copper)
 wall(0,11,15,7,26,1.1,bronze)
 drum(0,-8,13.1,13.4,5.7,light)
 drum(0,-8,13.6,19.1,.55,limestone)
 for(let i=0;i<7;i++){
  const radius=13.45*Math.sqrt(1-(i/7)**2)
  drum(0,-8,radius,19.65+i*.94,.94,copper)
 }
 drum(0,-8,2.25,26.23,1.85,slate)
 piece('spire',0,-8,2.55,2.55,28.08,1.55,copper)
 roof(0,-24.6,38.6,12.7,13.4,6.4,slate)
 for(let i=0;i<5;i++)wall(0,-33,22-i*.4,5-i*.67,i*.2,.2,limestone)
 for(const x of [-6,0,6]){
  wall(x,-30.58,4.3,.28,1,4.1,window)
  wall(x,-30.61,4,.34,6.1,6,window)
 }
 wall(0,-32,23,4.6,5.1,.65,limestone)
 for(const x of [-9,-3,3,9]){
  drum(x,-33,.63,1,4.1,light)
  drum(x,-33,.58,5.75,6.85,limestone)
  drum(x,-33,.86,12.6,.5,limestone)
 }
 wall(0,-32,22.8,4.5,13.1,.95,light)
 piece('gable',0,-32,4.7,22.9,14.05,3.4,limestone,Math.PI/2)
 for(const s of [-1,1]){
  wall(s*10,-31,4.8,5,0,15,ochre)
  wall(s*10,-31,5.4,5.6,15,.8,limestone)
  roof(s*10,-31,5.2,5.3,15.8,3,bronze)
  drum(s*10,-31,.55,18.8,2.2,bronze)
  for(const x of [14,17])wall(s*x,-30.53,1.8,.33,6.6,4.7,window)
 }
}
