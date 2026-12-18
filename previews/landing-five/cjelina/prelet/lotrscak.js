export function lotrscak({shape}){
 const yaw=-.184, c=Math.cos(yaw),s=Math.sin(yaw)
 const stone=0xefe7d5,frame=0xbaa98c,slate=0x53463f,iron=0x27323a
 function add(kind,x,z,w,d,y,h,color,tilt=0){
  shape(kind,158+x*c+z*s,-1517+z*c-x*s,w,h,d,36+y+h/2,color,yaw,tilt)
 }
 for(let floor=0;floor<5;floor++){
  const a=9.6-floor*.17,b=10-floor*.16,y=floor*3.8
  add('box',0,0,a,b,y,3.8,stone)
  for(const k of [-1,1]){
   const w=floor<2?.53:1.04
   add('box',k*2,b/2,w,.14,y+1,1.65,iron)
   add('box',k*2,b/2+.1,w+.16,.32,y+.85,.15,frame)
   add('box',a/2,k*2,.13,w,y+1,1.65,iron)
   add('box',-a/2,k*2,.13,w,y+1,1.65,iron)
  }
 }
 add('box',0,-5,1.67,.24,0,2.77,slate)
 add('box',0,4.76,1.27,.14,16,1.45,iron)
 add('round',0,5.25,.25,.25,15.92,1.62,iron,Math.PI/2)
 add('box',0,0,9.43,9.9,18.75,.25,frame)
 add('hip',0,0,9.72,10.22,19,5,slate)
 add('round',0,0,2,2,21.7,2.3,stone)
 add('round',0,0,2.42,2.42,24,.29,iron)
 for(let i=0;i<8;i++){
  const t=i*Math.PI/4
  add('box',1.8*Math.sin(t),1.8*Math.cos(t),.2,.2,24.29,2.62,slate)
 }
 add('round',0,0,2.15,2.15,26.91,.24,slate)
 add('spire',0,0,2.29,2.29,27.15,2.85,iron)
}
