export function buildings({box,random,night}){
 const white=0xeeeae0,concrete=0xc9c9bd,ivory=0xffefb8,frame=0x446069
 function glass(){
  return night&&random()<.29?0xffcb70:[0x638d9a,0x446775,0x375667,0x7d9da2,0x557683][Math.floor(random()*5)]
 }
 function roof(x,z,w,d,h,fill=0xb9c2bd){
  box(x,z,w,d,h-.18,.26,fill)
  for(const s of [-1,1]){
   box(x+s*(w-.24)/2,z,.24,d,h-.3,.64,white)
   box(x,z+s*(d-.24)/2,w,.24,h-.3,.64,white)
  }
 }
 function panels(x,z,w,d){
  const [a,b,y]=[Math.floor(w/1.65),Math.floor(d/2.5),panels.y]
  box(x,z,w,d,y+.16,.12,0x657884)
  for(let i=0;i<a;i++)for(let j=0;j<b;j++){
   box(x-w/2+w/a*(i+.5),z-d/2+d/b*(j+.5),w/a-.105,d/b-.14,y+.49,.13,random()>.5?0x2d455d:0x344c61,0,.087)
  }
 }
 function vent(x,z,y){
  box(x,z,2.1,1.35,y,.85,0xf5f2e7)
  box(x,z,1.66,1.04,y+.86,.08,0x607376)
  for(let i=-2;i<=2;i++)box(x+i*.31,z,.07,1,y+.94,.045,white)
 }
 function slab(x,w,d,h,levels,tower){
  const floor=(h-.4)/levels
  box(x,0,w,d,0,h,white)
  for(const sign of [-1,1]){
   const face=x+sign*w/2
   for(let j=0;j<levels;j++){
    const y=.18+j*floor
    box(face,0,.24,d-.6,y+.38,.85,ivory)
    box(face,0,.27,d-.58,y+1.24,floor-1.42,frame)
    for(let i=0;i<32;i++){
     const z=(i-15.5)*(d-.8)/32
     box(face+sign*.15,z,.065,(d-.8)/32-.1,y+1.35,floor-1.66,glass())
     if(random()<.29)box(face+sign*.2,z,.05,1.51,y+floor-.83,.53,0xaabab7)
     if(i%2===0)box(face+sign*.18,z-.81,.09,.08,y+1.2,floor-1.35,white)
    }
    box(face,0,.44,d,y+floor-.18,.17,white)
    if(tower)box(x,sign*(d/2+.01),w,.04,y,.045,0xa8acab)
   }
  }
  if(tower){
   box(x,0,w-1,d-1,h,2.4,0x253640)
   for(const s of [-1,1]){
    box(x,s*(d/2-.2),w,.41,h,2.75,white)
    for(let k=-24;k<=24;k+=6)box(x+s*(w/2-.18),k,.32,.28,h,2.6,concrete)
   }
   box(x,0,w,d,h+2.4,.38,white)
   roof(x,0,w,d,h+2.78)
   for(let k=-1;k<=1;k++)box(x,k*17,6.6,8,h+2.8,.65,0xd3cfc5)
   box(x,0,3.9,39,h+3.45,1.3,0x899799)
   for(let j=0;j<12;j++){
    box(x,-d/2-.45,1.6,.96,2+j*floor,.18,0x596566)
    for(const k of [-.54,.54])box(x+k,-d/2-.58,.085,.085,j*floor,floor,frame)
   }
   for(const z of [-17,18])box(x,z,.13,.13,h+3.45,3.8,frame)
  }else {
   roof(x,0,w,d,h,0xe3e5e0)
   for(let k=-8;k<=8;k++)box(x,k*3,w-.5,.09,h,.08,0xb7bbb4)
   box(x,0,.32,d,h,.18,0xbac7c5)
  }
 }
 slab(-72,15.45,53.05,47.5,12,true)
 slab(17,18.4,53.25,15.6,4,false)
 // B has a recessed glazed lobby across the west front and raised lecture halls behind it.
 box(-25,-5.5,48,57,0,8.35,white)
 box(-25,24.5,48,3,3.75,4.6,white)
 for(const [x,w] of [[-36.35,24.3],[-11,19]]){
  box(x,29.8,w,7.6,0,8.35,0x28444c)
 }
 box(-22.3,29.8,3.8,7.6,3.74,4.61,0x28444c)
 roof(-25,0,48,68,8.35)
 for(const x of [-48.6,-1.4])box(x,30,.8,8,0,8.35,white)
 for(let i=-13;i<=13;i++){
  if(i===1||i===2)continue
  box(-25+i*1.67,33.66,1.58,.12,.65,3.24,glass())
  box(-25+i*1.67,33.82,.085,.12,.65,3.25,frame)
 }
 for(let i=-4;i<=4;i++)box(-25+i*5.55,33.97,.36,.48,.55,3.52,white)
 for(let i=0;i<12;i++)box(-25,33.96,46.6,.38,4.52+i*.242,.143,0x33474a)
 for(const y of [4,7.48])box(-25,34,48,.44,y,.5,white)
 for(let i=0;i<5;i++)box(-25,35.6-i*.38,46.6,.45,0,.14*(i+1),concrete)
 for(const offset of [-2.7,2.7]){
  const mid=-25+offset
  if(offset<0)box(mid,34.04,3.55,.18,.7,3.22,0x243b42)
  for(const side of [-1,1]){
   if(offset>0){box(mid+side*1.7,33.4,.09,1.55,.82,2.8,0x487688);continue}
   box(mid+side*.84,34.16,1.56,.08,.82,2.8,night?0xffcb70:0x66919c)
   box(mid+side*.14,34.25,.056,.09,1.38,1.24,white)
   box(mid+side*.84,34.22,1.54,.04,2.01,.082,white)
  }
  box(mid,34.18,3.8,.4,3.7,.22,frame)
 }
 box(-25,-2,20,45,8.35,1.16,concrete)
 roof(-25,-2,20,45,9.52)
 panels.y=9.52;panels(-25,-2,17.4,41)
 panels.y=8.35
 for(const x of [-42,-8])for(const z of [-20,-5,10,26])panels(x,z,10.6,11.8)
 for(const x of [-42,-8])for(const z of [-12,2,18])vent(x,z,8.4)
 for(const x of [-49,-1])for(let i=-4;i<=4;i++)box(x,i*5,.18,4.25,2,4,0x476677)
 // Two roofed links run the length of the campus, through the courtyards.
 for(const x of [-57,3.4,32])for(const z of [-15,15]){
  box(x,z,16,4.4,0,3.4,frame)
  for(let j=-4;j<=4;j++)for(const s of [-1,1])box(x+j*1.7,z+s*2.22,1.54,.12,.5,2.71,0x84b6b9)
  box(x,z,16,5.1,3.4,.47,white)
 }
 // D, inner crossbars and two open courts, with the Vukovarska portal on the south.
 function wing(x,z,w,d){
  box(x,z,w,d,0,15.8,white)
  for(let f=0;f<4;f++){
   for(const sign of [-1,1]){
    for(let i=0;i<Math.floor(d/3.5);i++)
     box(x+sign*w/2,z+(i-(Math.floor(d/3.5)-1)/2)*3.5,.18,2.8,f*3.86+1.17,1.88,glass())
    for(let i=0;i<Math.floor(w/3.5);i++)
     box(x+(i-(Math.floor(w/3.5)-1)/2)*3.5,z+sign*d/2,2.75,.2,f*3.86+1.17,1.88,glass())
   }
  }
  roof(x,z,w,d,15.84)
  panels.y=15.84;panels(x,z,w-1.6,d-1.6)
 }
 wing(43,0,11,91);wing(75,0,12,91)
 for(const z of [-20.5,0,24])wing(58.75,z,20.5,10.6)
 for(const z of [-39,39])box(58.7,z,20.4,13,0,4.4,0xabb9b8)
 for(const x of [43,75]){
  for(const z of [-45.65,45.65]){
   box(x-1,z,2.1,.22,.25,14.4,frame)
   for(let j=0;j<10;j++)box(x-1,z,2.2,.28,.5+j*1.45,.1,white)
   box(x-1,z,.1,.3,0,14.7,white)
  }
 }
 for(const z of [-11,12])box(81,z,1.85,3.7,.02,16.9,0x436174)
 box(81.25,0,.7,17,0,5.4,0x304559)
 box(82.2,0,3.8,18,4.9,.45,0x778383)
 for(const z of [-8,8])box(83,z,.48,.48,0,5,0xb5b7af)
 box(-70,-39,12,20,0,6,0x879594)
 roof(-70,-39,12,20,6,frame)
 for(let i=0;i<5;i++)box(-63.94,-47+i*3.7,.1,2.3,1.6,3,glass())
}
