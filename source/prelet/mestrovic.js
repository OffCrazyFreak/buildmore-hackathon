// The portal looks up Račkoga towards the cathedral.
export function mestrovic({box,shape}){
 const x=1240,z=-997,axis=Math.atan2(650-x,-1510-z)
 const stone=0xefe9d7,ledge=0xc5c1b6,glass=0x8db0b9
 function ring(r,y,h,c){
  shape('round',x,z,r,h,r,y+h/2,c,axis+Math.PI/16)
 }
 function bay(a,r,w,d,y,h,c,u=0){
  box(x+Math.sin(a)*r+Math.cos(a)*u,z+Math.cos(a)*r-Math.sin(a)*u,w,d,y,h,c,a)
 }
 for(let i=0;i<5;i++)ring(20.8-i*.3,.19*i,.19,i%2?ledge:stone)
 ring(16,.95,10.65,0xa09886)
 for(let i=0;i<36;i++){
  const a=axis+(i+.5)*Math.PI/18
  bay(a,18.86,.94,1.14,.95,10.65,stone)
  bay(a,18.86,1.08,1.3,.95,.26,ledge)
  if(i>0&&i%3===0)bay(a-Math.PI/36,15.92,1.63,.32,2.1,5.7,0x40525a)
 }
 bay(axis,16.15,5.8,.44,.95,5.5,0x303f43)
 for(const i of [-1,0,1])bay(axis,16.43,1.58,.22,.95,4,0x85694d,i*1.82)
 ring(19.9,11.6,.24,ledge)
 ring(20,11.84,1.65,stone)
 ring(19.76,13.49,.18,0xa7a699)
 ring(18.9,13.67,.24,0x7d8886)
 ring(10,13.91,.54,stone)
 for(let i=0;i<6;i++)ring(9.5*Math.sqrt(1-(i/6)**2),14.45+i*2.3/6,2.3/6,i%2?glass:0xb6ccd0)
}
