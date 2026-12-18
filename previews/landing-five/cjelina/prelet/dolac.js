// Dolac 2. Surveyed footprint from OpenStreetMap, stairs facing Splavnica.
export function dolac({shape}){
 const yaw=-.176,cos=Math.cos(yaw),sin=Math.sin(yaw)
 function place(kind,u,v,w,d,y,h,color){
  shape(kind,466+cos*u+sin*v,-1468-sin*u+cos*v,w,h,d,y+h/2,color,yaw)
 }
 const slab=(...args)=>place('box',...args)
 const plaster=0xe6c797,limestone=0xffe6c1
 slab(0,-3.7,39,78.6,8,7.8,plaster)
 slab(0,-3.7,39.7,79,15.8,.65,0xd4c4ae)
 for(const side of [-1,1]){
  slab(side*19.46,-3.7,.45,78,16.45,.65,limestone)
  for(let i=0;i<17;i++)slab(side*19.52,-40+i*4.45,.2,3.54,10,4.35,0x40525c)
  slab(side*13,39.3,12.8,7.4,8,8.45,plaster)
  slab(side*13,42.92,12.9,.45,16.45,.7,limestone)
  for(let i=-1;i<=1;i++)slab(side*13+i*4,43.06,3.4,.22,10,5.25,0x4d5650)
 }
 for(let i=0;i<18;i++)slab(0,36.03+i*.406,13,.406,9.2,7.25-i*.21,limestone)
 for(let row=0;row<12;row++){
  const z=-39+row*5.8+(row>=6?3:0)
  for(let col=0;col<6;col++){
   if((row*7+col*13)%17===1)continue
   const x=-15.3+col*5.35+(col>=3?3.85:0)
   slab(x,z,3.7,1.42,16.45,.94,0x97633e)
   place('round',x,z,.096,.096,17.39,1.36,0x614736)
   place('spire',x,z,2.52,2.52,18.75,1.23,[0xd82927,0xeb3723,0xbc2622][(col+row)%3])
  }
 }
}
