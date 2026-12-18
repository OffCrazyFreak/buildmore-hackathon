// The south slope faces the square, with the old Zagreb shield on the right.
export function mark({shape,box}){
 const x=190,z=-1713,y=36
 const stone=0xffefcf,red=0xc04328,blue=0x284575,white=0xfffcf4,slate=0x32564e
 function wall(a,b,w,d,h,l,c){box(x+a,z+b,w,d,y+h,l,c)}
 function roof(a,b,w,d,h,l,c){shape('gable',x+a,z+b,w,l,d,y+h+l/2,c)}
 function spire(a,b,r,h,l,c){shape('spire',x+a,z+b,r,l,r,y+h+l/2,c)}
 function drum(a,b,r,h,l,c){shape('round',x+a,z+b,r,l,r,y+h+l/2,c)}
 wall(-5,0,25,16,0,12,stone)
 roof(-5,0,25.6,17,12,11,white)
 wall(10,0,6,9,0,10,stone)
 roof(10,0,6,10,10,7,red)
 for(const s of [-1,0,1]){
  const r=s?2.36:4.48,a=s?8.3:13,h=s?8:10
  drum(a,s*5.7,r,0,h,stone)
  spire(a,s*5.7,r+.36,h,s?3:7,red)
 }
 for(const i of [-15,-11,-7,0,4]){
  wall(i,8.1,1.25,1.3,0,12.3,stone)
  wall(i+1.6,8.11,1.18,.32,3,7,blue)
 }
 wall(-5,8.56,5.6,2.4,0,7.7,stone)
 wall(-5,9.85,3.8,.4,0,5.4,0x56372e)
 shape("gable",x-5,z+8.75,2.6,4.2,6.4,y+9.8,red,Math.PI/2)
 const shields=[
  'rrrrrrrrr...rrrrrrrrr',
  'rwrwbbbbr..rwwwrwwwr',
  'rrwrbybyr...rwrrwrrwr',
  'rwrwbbybr...rwwwwwwwr',
  'rrwrbbbbr...rwwrrrwwr',
  '.rbbbbbr.....rwrrrwr.',
  '..rwwwr.......rwwwr..',
  '...rrr.........rrr...'
 ]
 const colors={w:white,r:red,b:blue,y:0xffce42}
 const tilt=Math.atan2(11,8.5),step=Math.hypot(11,8.5)/13
 function tile(i,j,w,c){
  const u=(j+.5)*step
  box(x-5+i,z+u*Math.cos(tilt),w,step*.98,y+23.17-u*Math.sin(tilt),.28,c,0,tilt)
 }
 for(let j=0;j<13;j++){
  if(j===0||j===11||j===12)tile(0,j,25.4,j===11?blue:red)
  else {
   for(const s of [-1,1])tile(s*11.67,j,1.45,j%2?blue:red)
   const row=shields[j-2]||''
   for(let i=0;i<row.length;i++)if(colors[row[i]])tile(i-10,j,.98,colors[row[i]])
  }
 }
 const a=10,b=-8.7
 wall(a,b,7.6,7.6,0,28,stone)
 for(const h of [13,20,27])wall(a,b,8.1,8.1,h,.72,0xd39855)
 for(const s of [-1,1]){
  wall(a+s*3.86,b,.42,2.2,22,4,blue)
  wall(a,b+s*3.86,2.2,.42,22,4,blue)
 }
 drum(a,b,4.4,28,2,slate)
 spire(a,b,5.1,30,6,slate)
 drum(a,b,1.91,34,4,0xd6974b)
 spire(a,b,2.94,38,5.2,slate)
 wall(a,b,.38,.38,43,2.7,0xffcb70)
 wall(a,b,1.8,.36,44.7,.32,0xffcb70)
}
