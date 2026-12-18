export function strojar({box}){
 const corners=[[1395.3,-271.3],[1402.6,-308.4],[1424.6,-309.3],[1427.1,-273.5]]
 const dark=0x203841
 box(1413,-290,21.5,35,0,94.8,dark,.05)
 for(let i=0;i<4;i++){
  const [x,z]=corners[i],[u,v]=corners[(i+1)%4]
  const len=Math.hypot(u-x,v-z),yaw=Math.atan2(z-v,u-x)
  function panel(t,out,w,y,h,color,depth=.15){
   box(x+(u-x)*t-out*Math.sin(yaw),z+(v-z)*t-out*Math.cos(yaw),w,depth,y,h,color,yaw)
  }
  panel(.5,0,len,0,96.15,dark,.46)
  for(let f=0;f<25;f++){
   const y=4.8+3.6*f
   panel(.5,.26,len-.4,y,2.38,f%3?0x557585:0x476271)
   for(let j=0;j<3;j++){
    const t=(j+.26+((f*17+j*7+i)%9)*.053)/3
    panel(t,.42,.86,y+.04,2.26,[0x97c6ec,0xe2edef,0x354e6f,0x687d98,0xb8cc66][(f+i+j*3)%5])
   }
  }
  panel(.5,.29,len,4.14,.36,0xb2c5c6)
  panel(.5,.27,len-2,.15,3.8,0x4b6b72)
  panel(.5,-3.9,len*.85,94.82,.33,0x617079,7.6)
 }
 box(1413,-290,18,29,94.8,.29,0x526975,.05)
 box(1413,-290,11,16,95.1,.95,0x7d8c91,.05)
}
