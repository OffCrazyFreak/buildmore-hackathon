// Coordinates in metres relative to FER. The long axis of each footprint is taken from the orthophoto.
export function trnjeBlocks({box,random}){
 const pale=0xe6dfcd, grey=0x9ca8a7, gold=0xe0c894, sand=0xc4b49f, glass=0x416579
 function building(x,z,w,d,f,c=pale,turn=0,style='strip'){
  const h=f*3.35,cos=Math.cos(turn),sin=Math.sin(turn)
  function local(a,b,W,D,y,H,color){
   box(x+a*cos+b*sin,z+b*cos-a*sin,W,D,y,H,color,turn)
  }
  local(0,0,w,d,-.42,h+.42,c)
  local(0,0,w+.55,d+.55,h,.54,pale)
  local(0,0,w-1.1,d-1.1,h+.54,.31,style==='lab'?0x485763:0x899391)
  const n=Math.max(1,Math.floor(Math.max(w,d)/22))
  for(let i=0;i<n;i++){
   const off=(i-(n-1)/2)*17
   local(w>d?off:0,w>d?0:off,4,4,h+.85,1+random()*1.5,grey)
  }
  for(const s of [-1,1]){
   const long=w>d,l=long?w:d,depth=long?d:w
   function facade(a,width,y,height,color,extrude=.3){
    local(long?a:s*depth/2,long?s*depth/2:a,long?width:extrude,long?extrude:width,y,height,color)
   }
   for(let j=0;j<f;j++){
    const y=.75+j*3.35
    if(style==='lab'||style==='office'){
     const count=Math.floor(l/4.6)
     for(let k=0;k<count;k++)facade(l*((k+.5)/count-.5),l/count-.7,y,style==='office'?2.15:1.75,random()<.075?0xffdc83:glass)
    }else facade(0,l-2,y,1.9,glass)
    if(style==='balcony')facade(0,l-.7,y-.49,.57,pale,2.1)
    if(long)local(s*w/2,0,.26,d*.5,y,1.53,glass)
    else local(0,s*d/2,w*.5,.26,y,1.53,glass)
   }
   if(style!=='office')for(let i=-l/2+3;i<l/2-2;i+=style==='balcony'?6:4.7)facade(i,.45,.12,h-.12,c,.62)
   facade(0,5,0,2.8,0x243e4d,.7)
   facade(0,6.1,2.87,.35,pale,3.8)
  }
 }
 // Faculty complex and the landscaped courts between FER and Miramarska.
 building(-12,-86,109,18,5,grey,.045,'lab')
 building(-57,-72,17,3,4,sand,.045)
 building(9,-181,19,102,8,pale,0,'balcony')
 building(69,-137,24,97,5,pale,0,'office')
 building(-60,-224,73,11,4,sand)
 building(-49,-204,57,15,4,grey)
 building(-36,-214,13,4,3,glass)
 building(-120,-182,47,37,2,grey)
 building(-121,-156,36,13,3,pale)
 building(-163,-131,28,51,3,pale)
 building(-144,-143,9,29,2,sand)
 for(const x of [-120,-170])building(x,-85,29,18,5,grey,.04,'office')
 building(-211,-144,11,64,3,0xba7453,.17)
 building(-228,-38,75,18,6,pale,.10)
 building(-199,-14,21,32,5,sand,.28)
 building(-243,-82,53,22,6,pale,.06)
 building(-206,-87,13,36,5,pale,.30)
 building(-113,-287,32,21,2,grey)
 // West of Unska and below the railway.
 building(-51,225,19,31,4,pale)
 building(-40,252,31,20,3,0xa96e61)
 building(-39,200,52,15,6,pale)
 building(-28,177,28,14,9,glass,0,'office')
 building(12,216,25,89,6,pale,0,'balcony')
 building(61,171,29,64,3,sand,0,'office')
 for(const z of [178,223])building(-104,z,42,15,4,pale)
 building(-105,200,14,29,3,sand)
 building(-202,128,108,14,8,grey,.074,'balcony')
 for(const [x,z,w] of [[-204,234,103],[-168,239,82]]){
  building(x,z,17,w,5,sand,.03)
  for(let i=-1;i<=1;i++)building(x-16,z+i*33,12,16,5,gold,.03)
 }
 building(-228,160,29,27,3,grey)
 building(-234,80,11,38,2,pale)
 building(-269,43,14,28,2,sand)
 // South of Vukovarska, including the hotel, offices and apartments.
 building(210,210,25,84,8,pale,0,'balcony')
 building(170,234,21,32,4,sand)
 building(182,170,28,16,5,grey)
 building(266,183,17,24,5,pale)
 building(288,202,40,12,5,pale)
 building(261,295,91,9,7,pale)
 building(218,-7,17,77,4,sand)
 building(245,32,30,44,4,pale)
 building(251,-21,48,21,4,sand)
 building(188,-86,65,23,5,pale)
 building(174,-142,39,83,4,gold)
 building(222,-165,45,38,6,sand)
 for(const z of [-75,-129])building(256,z,59,15,9,pale,.16,'balcony')
 building(215,-203,108,14,8,grey)
 building(164,-230,15,32,6,sand)
 building(201,-230,48,14,5,pale)
 building(253,-224,47,24,4,grey)
 building(298,-134,14,161,4,sand)
}
