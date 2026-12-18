export function grounds({box,shape,random,night}){
 const path=0xe0dacc, road=0x6a7779, lawn=0x85b875, bark=0x785a41
 box(0,0,184,121,-4.5,4.2,0x597667)
 box(0,0,184,121,-.65,.58,lawn)
 box(0,-1,167,98,-.28,.27,path)
 box(-27,39,62,18,-.08,.14,path)
 box(-28,53,128,8,-.25,.25,road)
 box(88,0,8,121,-.25,.25,road)
 box(-3,-54,178,7,-.25,.25,road)
 for(let j=-88;j<88;j+=7){
  box(j,-54,3.8,.15,.01,.025,path)
  if(j<35)box(j,53,3.8,.15,.01,.025,path)
 }
 for(let z=-57;z<=57;z+=7)box(88,z,.14,3.7,.01,.025,path)
 for(let i=0;i<8;i++){
  box(-29+i,53,.54,7,.01,.025,0xf7f5e8)
  box(88,33+i,7,.54,.01,.025,0xf7f5e8)
 }
 function tree(x,z,h){
  shape('trunk',x,z,.44,h*.6,.44,h*.3,bark)
  const green=[0x41865b,0x69a653,0x92be58,0x489e77,0x32785b][Math.floor(random()*5)]
  shape('leaf',x,z,h*.67,h*.78,h*.64,h*.68,green,random()*5)
  shape('leaf',x+h*.18,z+h*.11,h*.4,h*.58,h*.45,h*.56,green,random()*5)
 }
 for(const x of [-56,3.5,32]){
  for(const z of [-24,0,25]){
   box(x,z,7,14,.01,.1,lawn)
   for(let j=-1;j<2;j++)tree(x+random()*1.7,z+j*4.5,4+random()*3.4)
  }
 }
 for(const [x,z,w,d] of [[-71,40,26,15],[17,39,28,18],[-86,0,9,92],[-28,-43,61,9],[17,-40,26,16],[57,-39,18,11],[57,38,18,11],[60,53,41,12]]){
  box(x,z,w,d,-.05,.14,lawn)
  for(let i=0;i<w*d/37;i++)tree(x+(random()-.5)*(w-3),z+(random()-.5)*(d-3),5+random()*6)
 }
 for(let i=0;i<15;i++)tree(-85+11.5*i,58.4,5+random()*4)
 for(let i=0;i<10;i++)tree(82.45,-44+9*i,4+random()*2)
 for(let i=0;i<5;i++){
  box(81.25,-21+i*2.7,.11,.11,0,7,0x566367)
  box(81.3,-20.3+i*2.7,.085,1.42,5.15,1.76,[0x2479ab,0xe5e1d4,0xc34333][i%3])
 }
 for(const x of [-44,-34,-16,-6]){
  box(x,39.2,.15,.15,0,4.8,0x344044)
  for(const s of [-1,1]){
   box(x+.46*s,39.2,.9,.72,4.7,.18,0x293737)
   box(x+.46*s,39.2,.86,.68,4.55,.14,0xffdc83)
  }
 }
 for(let i=-1;i<=1;i++){
  box(-25+6*i,42,5.95,12,.068,.018,0xd7d4ca)
 }
 for(const x of [-63,-52,-39,-9,4,22,47,63]){
  const z=x%2? -56:51
  box(x,z,4.3,1.83,.24,.83,[0x386882,0xe6e1d9,0xc76c56,0x314344][Math.floor(random()*4)])
  box(x,z,2.4,1.62,1.07,.58,0x39515a)
  box(x,z,2.12,1.6,1.65,.12,0xbecbcc)
  for(const s of [-1,1])box(x+1.35*s,z,.65,1.89,.02,.58,0x253339)
 }
 for(let j=0;j<52;j++){
  const x=-47+random()*44,z=36.8+random()*10
  shape('trunk',x,z,.51,1.12,.51,.68,[0xfb934d,0x18536b,0x35384a,0xdfd292,0x29835f][j%5])
  shape('leaf',x,z,.42,.46,.42,1.52,0x895f46)
 }
}
