// The ellipse and the long southern wing have different bearings.
export function zgtower({box,shape}){
 const x=2794.8,z=13.3,yaw=-.429
 const glass=0x456b7d,shadow=0x233d52,steel=0x9caeb2,roof=0x74818a
 function oval(a,b,y,h,c){
  shape('round',x,z,a,h,b,y+h/2,c,yaw)
 }
 oval(23.95,10.53,0,78.35,glass)
 const pitch=78.35/22
 for(let i=1;i<22;i++)oval(24.11,10.67,i*pitch-.41,.76,shadow)
 for(let i=0;i<16;i++){
  const t=i*Math.PI/8,u=24.14*Math.sin(t),v=10.72*Math.cos(t)
  box(x+u*Math.cos(yaw)+v*Math.sin(yaw),z+v*Math.cos(yaw)-u*Math.sin(yaw),.26,.26,0,78.45,steel,yaw)
 }
 oval(24.18,10.78,78.35,.65,steel)
 oval(21.3,8.35,79,.14,roof)
 oval(9,4,79.14,1.86,shadow)
 const angle=.0556
 box(2813.3,40.5,89.7,15.7,0,32.1,glass,angle)
 for(let i=1;i<=9;i++)box(2813.3,40.5,90,16.1,i*3.55-.68,.68,steel,angle)
 box(2813.3,40.5,90,16.2,32.1,.48,steel,angle)
 box(2813.3,40.5,88,14,32.58,.16,roof,angle)
 box(2789.5,28.1,16.6,12.4,0,18,shadow,angle)
 box(2846.9,32.8,18.6,5.3,0,31.8,shadow,angle)
 for(let i=-1;i<=1;i++)box(2813+i*21,40.5-i*1.17,12,6,32.74,1.55,0xb3b6b0,angle)
}
