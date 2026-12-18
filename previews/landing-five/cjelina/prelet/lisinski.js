// The glazed hall faces Vukovarska. The copper vault spans north to south.
export function lisinski({box}){
 const yaw=Math.atan2(2.8,71.9),c=Math.cos(yaw),s=Math.sin(yaw)
 const stone=0xe5dfcf,frame=0x5c635f,glass=0x335669
 function part(x,z,w,d,y,h,color,tilt=0){
  box(699.7+c*x+s*z,-1.2-s*x+c*z,w,d,y,h,color,yaw,tilt)
 }
 part(0,0,71.8,58.9,0,1.3,stone)
 part(0,0,67,54,1.3,4,0x263e48)
 part(0,0,71.4,58.6,5.3,.7,stone)
 part(0,0,70.8,58,6,8.6,glass)
 part(0,0,71.9,59,14.6,.9,stone)
 part(0,0,71,58,15.5,.15,0x93958c)
 for(const side of [-1,1]){
  for(let i=-16;i<=16;i++)part(i*2.15,29.06*side,.14,.17,6,8.6,frame)
  for(let i=-13;i<=13;i++)part(35.46*side,i*2.15,.17,.14,6,8.6,frame)
  for(let i=-7;i<=7;i++)part(i*4.45,27.7*side,.43,.43,1.3,4,stone)
  for(let i=-5;i<=5;i++)part(34*side,i*4.8,.43,.43,1.3,4,stone)
 }
 for(let j=0;j<4;j++)part(-6,29.8+j*.42,24,.42,0,1.22-j*.3,stone)
 const top=z=>24-8*(z/25)**2
 for(let i=0;i<16;i++){
  const a=-25+i*3.125,b=a+3.125
  const y=(top(a)+top(b))/2,z=(a+b)/2
  const angle=Math.atan2(top(a)-top(b),b-a)
  const span=Math.hypot(b-a,top(a)-top(b))
  part(1.7,z,60.3,b-a,15.64,Math.min(top(a),top(b))-15.64,0x2d594f)
  part(1.7,z,60.7,span,y-.84,.93,i%2?0x42796c:0x467c70,angle)
 }
}
