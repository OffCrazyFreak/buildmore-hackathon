const form = document.querySelector("form");
const team = document.querySelector("#team");
const menu = document.querySelector("#menu");
const links = document.querySelector("#links");
function toggleMenu(open){
 links.classList.toggle("open",open);
 menu.setAttribute("aria-expanded",open);
 menu.textContent=open?"×":"☰";
}
menu.onclick=()=>toggleMenu(!links.classList.contains("open"));
links.onclick=()=>toggleMenu(false);
document.addEventListener("keydown",event=>{if(event.key==="Escape")toggleMenu(false)});
function updateTeam(){
 team.hidden=form.elements.broj.value==="1";
 form.elements.tim.required=!team.hidden;
 form.elements.tim.disabled=team.hidden;
}
form.elements.broj.onchange=updateTeam;
updateTeam();
form.onsubmit=event=>{
 event.preventDefault();
 form.querySelector("output").textContent="Obrazac je ispravno popunjen. Ovo je proba pa prijava nije poslana.";
};
form.oninput=()=>form.querySelector("output").textContent="";
form.querySelector("button").disabled=false;
function openDetails(){
 const target=document.getElementById(location.hash.slice(1));
 if(target instanceof HTMLDetailsElement)target.open=true;
}
window.addEventListener("hashchange",openDetails);
openDetails();
const theme=document.body.className;
const canvas=document.querySelector("canvas");
const ctx=canvas?.getContext("2d");
const tau=Math.PI*2;
const green=getComputedStyle(document.body).getPropertyValue("--green");
let width,height,scale,time=0,aimX=0,aimY=0,x=0,y=0;
function polygon(points,fill,stroke){
 ctx.beginPath();
 for(const point of points)ctx.lineTo(...point);
 ctx.closePath();
 ctx.fillStyle=fill;
 ctx.fill();
 ctx.strokeStyle=stroke;
 ctx.lineWidth=.85;
 ctx.stroke();
}
function cube(){
 const unit=scale*.083;
 const angle=.68+Math.sin(time*.4)*.21+x*.35;
 const slope=.48+y*.12;
 const blocks=[];
 for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)for(let k=-2;k<=2;k++){
  if(Math.abs(i)<2&&Math.abs(j)<2&&Math.abs(k)<2)continue;
  const wave=Math.pow(.5+.5*Math.sin(time*1.1+i*.7+j*.55+k*.75),4);
  const a=i*(1.07+wave*.24),b=j*(1.07+wave*.24);
  const depth=a*Math.sin(angle)+b*Math.cos(angle);
  blocks.push({cx:unit*(a*Math.cos(angle)-b*Math.sin(angle)),cy:unit*(depth*slope-k*(.97+wave*.23)),depth:depth+k*.42,bright:(i+j+k+6)%4===0||wave>.77,wave});
 }
 blocks.sort((a,b)=>a.depth-b.depth);
 ctx.translate(width*.5,height*.5);
 for(const {cx,cy,bright,wave} of blocks){
  const u=unit*.94;
  const right=[u*Math.cos(angle),u*Math.sin(angle)*slope],left=[-u*Math.sin(angle),u*Math.cos(angle)*slope];
  function corner(a,b,h=0){return [cx+right[0]*a+left[0]*b,cy+right[1]*a+left[1]*b+h*u*.87]}
  const A=corner(-.5,-.5),B=corner(.5,-.5),C=corner(.5,.5),D=corner(-.5,.5);
  const edge=bright?"#a8ff89":"#4fa65a";
  polygon([A,B,C,D],bright?"#9afa76":"#193e25",edge);
  polygon([D,C,corner(.5,.5,1),corner(-.5,.5,1)],bright?green:"#0a2416",edge);
  polygon([B,C,corner(.5,.5,1),corner(.5,-.5,1)],bright?"#1b811d":"#08120c",edge);
 }
}
function poster(){
 ctx.translate(width*.5,height*.5);
 const radius=scale*.355;
 for(let i=0;i<38;i++){
  const t=i/37;
  ctx.save();
  ctx.rotate(t*2.7+time*.22+x*.65);
  ctx.strokeStyle="hsl(117 73% "+(32+t*45)+"%)";
  ctx.lineWidth=scale*.005;
  ctx.beginPath();
  const half=radius*(.76+.15*Math.sin(t*5+time+y));
  ctx.roundRect(-half,-half*.8,half*2,half*1.6,half*.22);
  ctx.stroke();ctx.restore();
 }
}
function terrain(){
 const step=Math.max(3,width/310);
 for(let row=0;row<85;row++){
  const z=row/85;
  const base=height*(.63+z*.35);
  ctx.fillStyle="hsl(115 80% "+(32+z*38)+"%)";
  for(let px=0;px<width;px+=step){
   const u=px/width;
   const wave=Math.sin(u*11+time*.5+z*3+x)*.06+Math.cos(u*19-z*4+time*.32)*.031;
   const peak=Math.pow(Math.abs(u-.5)*2,2);
   const py=base+height*((wave-.18*peak)*(1-z*.6)+.035*Math.sin(u*8+z*10+time)+.04*y);
   ctx.globalAlpha=(.28+.67*Math.sin(z*3.13))*(1-z*.7);
   ctx.fillRect(px,py,1+z*1.6,1+z*1.6);
  }
 }
}
function wave(){
 for(let side of [-1,1]){
  ctx.save();ctx.translate(width/2,height/2);ctx.scale(side,side);
  for(let n=0;n<100;n++){
   const k=n/100;
   ctx.beginPath();
   for(let j=0;j<=110;j++){
    const u=j/110;
    const px=width*(.43+.16*Math.cos(u*6.2+time*.31+k*1.65)+.086*Math.sin(u*9+k*2+x));
    const py=height*((u-.5)*1.5+.18*Math.sin(k*4+u*5+time*.4+y));
    ctx.lineTo(px,py);
   }
   ctx.strokeStyle="hsla("+(105+38*k)+" 80% "+(46+39*k)+"% / "+(.17+.49*k)+")";
   ctx.lineWidth=.85;ctx.stroke();
  }
  ctx.restore();
 }
}
function draw(){
 if(!canvas)return;
 ctx.save();ctx.clearRect(0,0,width,height);
 ({cube,poster,terrain,wave})[theme]();
 ctx.restore();
}
function size(){
 const ratio=Math.min(2,devicePixelRatio);
 width=canvas.clientWidth;height=canvas.clientHeight;
 scale=Math.min(width,height);
 canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
 ctx.scale(ratio,ratio);draw();
}
const reduce=matchMedia("(prefers-reduced-motion: reduce)");
let paused=reduce.matches,visible=true,last=0,frame;
const pause=document.querySelector("#pause");
function animate(now){
 if(now-last>32){
  time+=Math.min(.06,(now-last)/1000);last=now;
  x+=(aimX-x)*.08;y+=(aimY-y)*.08;
  draw();
 }
 frame=requestAnimationFrame(animate);
}
function sync(){
 cancelAnimationFrame(frame);
 document.body.classList.toggle("paused",paused||!visible);
 pause.textContent=paused?"▷":"Ⅱ";
 pause.setAttribute("aria-label",paused?"Pokreni animaciju":"Zaustavi animaciju");
 if(!paused&&visible&&canvas&&!document.hidden)frame=requestAnimationFrame(animate);
}
if(canvas)new ResizeObserver(size).observe(canvas);
document.querySelector(".opening").onpointermove=event=>{
 aimX=event.clientX/innerWidth*2-1;aimY=event.clientY/innerHeight*2-1;
};
pause.onclick=()=>{paused=!paused;sync()};
reduce.onchange=()=>{paused=reduce.matches;sync()};
document.addEventListener("visibilitychange",sync);
new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync()}).observe(document.querySelector(".opening"));
sync();
