import parkingAreas from '../tlocrt/parking.json'
import {surface} from '../tlocrt/fer'
export function parking(group,{box,shape,random}){
 for(const path of parkingAreas)surface(group,[path],-.32,0x899096)
 function tree(x,z,r){
  shape('trunk',x,z,.56,r*1.6,.56,r*.68,0x655040)
  shape('leaf',x,z,r*1.8,r*2.35,r*1.75,r*1.86,random()>.5?0x457553:0x5e8952,random()*3)
  shape('leaf',x+r*.5,z+.28,r*1.35,r*1.55,r*1.45,r*1.64,0x709451,random()*3)
 }
 function aisle(x,z,u,v,count,sides){
  const yaw=Math.atan2(u-x,v-z),s=Math.sin(yaw),c=Math.cos(yaw),len=Math.hypot(u-x,v-z)
  function local(a,b,w,d,y,h,color){box(x+a*c+b*s,z+b*c-a*s,w,d,y,h,color,yaw)}
  local(0,len/2,4.55,len,-.31,.06,0x717c82)
  const palette=[0xfff9ea,0x26415d,0xc0c6c7,0x93382d,0x374450,0x596f86]
  for(const side of sides){
   const a=4.75*side
   for(let j=0;j<=count;j++){
    const b=2.85+j*2.48
    local(a,b,4.7,.075,-.29,.07,0xf5ebca)
    if(j===count||random()<.23)continue
    const paint=palette[Math.floor(random()*palette.length)]
    local(a,b+1.24,4.16,1.81,-.15,.84,paint)
    local(a,b+1.24,2.77,1.72,.69,.58,0x394857)
    local(a,b+1.24,1.98,1.61,1.27,.09,paint)
    for(const k of [-1,1])local(a+side*2.1,b+1.24+k*.54,.04,.47,.29,.2,0xf2eed5)
   }
  }
 }
 aisle(-43.77,36.26,-38.09,65.58,9,[-1,1])
 aisle(-28.02,35.74,-25.81,62.36,9,[-1,1])
 aisle(-11.71,35.31,-10.28,62.85,9,[1])
 aisle(3,35.15,4.6,62.83,9,[-1,1])
 aisle(18.54,34.96,19.4,63.01,9,[-1,1])
 aisle(48.68,-31.03,18.3,-31.63,11,[-1,1])
 box(48.8,-35.6,4.35,9,-.28,.06,0x717c82)
 for(const x of [-55,-47,-39,-32,-25,-10,-3,4,11,18,26,33,40,47]){
  const z=x< -40?34:32.3
  box(x,z,3.8,2.1,-.28,.25,0x789860)
  if(x< -37||x>10)tree(x,z,2.6+random())
 }
 for(let z=39;z<60;z+=7)tree(33,z,2.65)
 for(let z=-38;z<28;z+=9)tree(-76,z,2.9+random())
 for(const x of [-45,19,49])for(const z of [-8,1,24])tree(x,z,2.2)
 box(-17.7,30.7,45,4.35,-.42,.51,0xd1cdc3)
 box(-17.7,32.2,5,7.8,.09,.59,0xcac2ac)
 for(let i=0;i<5;i++)box(-17.7,36.3+i*.36,5,.36,-.24,.79-i*.16,0xd7d8d1)
 for(const x of [-19.68,-15.72])box(x,28.83,.18,.72,.68,3.2,0x354854)
 // Bollards and pedestrians on the entrance forecourt.
 for(let i=0;i<26;i++){
  const x=random()*39-34
  if(Math.abs(x+17.7)<6)continue
  const z=30+random()*2.2
  const coat=i%3?0x354256:0x955936
  for(const s of [-1,1]){
   box(x+s*.115,z,.14,.18,.1,.76,0x303b4e)
   box(x+s*.248,z,.12,.17,.81,.52,coat)
  }
  box(x,z,.39,.27,.8,.63,coat)
  shape('leaf',x,z,.38,.43,.38,1.62,0xc89368)
 }
}
