import {trnjeBlocks} from './trnje-blocks'
import {courtyards} from './trnje-houses'

// Rectified World Imagery, zoom 18, centred at 45.8009371 N, 15.9711599 E.
// Local x runs along Unska to the south, z along Vukovarska to the west.
export function neighbourhood({box,shape}){
 let seed=341
 function random(){seed=seed*16807%2147483647;return seed/2147483647}
 const tools={box,shape,random}
 box(0,0,620,600,-3.1,2.68,0x819869)
 function path(x,z,u,v,width,top,color){
  box((x+u)/2,(z+v)/2,Math.hypot(u-x,v-z),width,top-.12,.12,color,Math.atan2(z-v,u-x))
 }
 const road=0x5f6971, kerb=0xbdb9ad, line=0xd8d6c6
 function street(x,z,u,v,w){
  path(x,z,u,v,w+3,-.33,kerb)
  path(x,z,u,v,w,-.26,road)
 }
 street(-310,-262,310,-262,19)
 street(-310,24,-125,2,7)
 street(-164,3,-99,141,7)
 street(-126,99,90,75,7)
 street(-110,162,40,143,6)
 street(-302,118,-152,102,7)
 street(-128,60,-92,50,6)
 street(-108,56,-92,53,8)
 street(-104,-53,-92,-54,7)
 street(-76,276,95,261,8)
 street(121,78,310,78,17)
 street(126,-49,283,-49,7)
 street(123,158,310,158,6)
 street(-291,-50,-267,-259,7)
 path(-286,299,-309,151,15,-.21,0x676863)
 for(const i of [-4,0,4])path(-286+i,299,-305+i,151,.74,-.13,0x313d44)
 box(112,0,39,600,-.32,.19,kerb)
 for(const x of [104,121])box(x,0,12,600,-.13,.14,road)
 box(112.5,0,5,600,-.13,.21,0x5a804b)
 for(const x of [111,114])box(x,0,.37,600,.08,.07,0x3c4949)
 for(const z of [-262,78,261]){
  box(112,z,31,23,.16,.08,road)
  for(let j=0;j<7;j++)for(const x of [96,128])box(x,z+j*2-6,3,.83,.03,.08,line)
 }
 for(let z=-294;z<298;z+=12){
  for(const x of [103,106,119,122])box(x,z,.17,5,.02,.08,line)
 }
 trnjeBlocks(tools)
 courtyards(tools)
 eurotower(box)
 function tree(x,z){
  const h=6+random()*6
  shape('trunk',x,z,.56,h*.58,.56,h*.25,0x755745)
  shape('leaf',x,z,h*.67,h*.84,h*.68,h*.71,[0x397257,0x568444,0x799943,0x366341][Math.floor(random()*4)],random())
 }
 for(const [x,z,w,d,n] of [[-5,73,53,17,17],[-38,-143,62,70,43],[39,-156,19,100,16],[-215,69,96,60,35],[-270,-160,24,106,17],[-132,-35,43,59,20],[155,212,29,60,12],[167,16,60,35,16],[19,240,12,22,6],[-89,-114,21,29,8],[14,116,43,12,6],[59,-225,41,38,10]]){
  for(let i=0;i<n;i++)tree(x+(random()-.5)*w,z+(random()-.5)*d)
 }
 for(let z=-240;z<294;z+=11){
  if(Math.abs(z-78)>17&&Math.abs(z-158)>7&&Math.abs(z+49)>7)tree(136,z)
  if(Math.abs(z)>93&&z<251)tree(90,z)
 }
 for(const [x,z,n] of [[-130,24,8],[35,-148,15],[84,-125,21],[-155,190,12],[35,203,12]]){
  box(x,z,9,n*3,-.42,.19,road)
  for(let i=0;i<n;i++){
   if(random()<.2)continue
   const at=z+(i-(n-1)/2)*3
   box(x,at,4.35,1.86,.02,.88,[0xd6d2c8,0x862d26,0x364b59,0x2d3e51][Math.floor(random()*4)])
   box(x,at,2.65,1.68,.9,.52,0x536973)
  }
 }
}

export function eurotower(box){
 for(const [x,h,f] of [[164,68,18],[228,96,26]]){
  const w=41,d=28
  box(x,115,w,d,-.42,h+.42,0x315e73)
  for(let i=0;i<f;i++)box(x,115,w+.43,d+.43,i*h/f,.78,0x74989c)
  for(const s of [-1,1]){
   for(let i=-9;i<=9;i++)box(x+i*2.15,115+s*14,.17,.74,0,h,0x9dbab8)
   for(let i=-6;i<=6;i++)box(x+s*20.5,115+i*2.15,.74,.19,0,h,0x789794)
  }
  box(x,115,w+.54,d+.54,h,.6,0xa7bab8)
  box(x,115,w-2,d-2,h+.6,.35,0x52636c)
  box(x,118,22,12,h+.95,2,0x8e9da0)
  for(let j=-2;j<=2;j++)box(x+j*4,107,3,4,h+.95,1.45,0xc0caca)
 }
 box(196,115,22,22,-.42,14,0x5d7076)
}
