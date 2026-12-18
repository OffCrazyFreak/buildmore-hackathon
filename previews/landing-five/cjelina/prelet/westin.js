// The long northern slab follows Kršnjavoga. The podium steps down to the south.
export function westin({box}){
 const yaw=-.453,c=Math.cos(yaw),s=Math.sin(yaw)
 const pale=0xeee7d7,glass=0x435969,fascia=0xc9c5b8,roof=0xa7a79d
 function part(u,v,w,d,y,h,color){
  box(-401+c*u+s*v,-629-s*u+c*v,w,d,y,h,color,yaw)
 }
 part(-1,-6,72,65,0,8,fascia)
 part(-1,-6,71,64,8,.35,roof)
 part(-12,30,58,18,0,10,pale)
 part(-12,30,56,16,10,.4,roof)
 part(29,20,22,40,0,13,pale)
 part(29,20,20,38,13,.4,fascia)
 for(let i=0;i<4;i++)part(29,8+i*7,6,3,13.4,1.6,glass)
 part(-2,-28,68,18,8.35,51.2,pale)
 for(let i=0;i<15;i++){
  const y=9.4+i*3.3
  for(const side of [-1,1])part(-2,-28+side*9.09,65,.24,y,1.9,glass)
  part(-2,-28,68.3,18.55,y+2,.45,fascia)
 }
 for(let i=-10;i<=10;i++)for(const side of [-1,1])
  part(-2+i*3,-28+side*9.18,.54,.42,8.35,51.2,pale)
 part(-2,-28,68.6,18.9,59.55,1.35,pale)
 part(-2,-28,67,17.4,60.9,.26,roof)
 part(-7,-28,29,9,61.16,3.8,fascia)
 part(21,-28,11,10,61.16,2.4,pale)
 part(27,-39,14,7,4,.65,pale)
 for(const x of [21,33])part(x,-41,.5,.5,0,4,fascia)
}
