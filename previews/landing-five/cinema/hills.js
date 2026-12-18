const el=document.querySelector('#hills'),ctx=el.getContext('2d')
let w=0,h=0
const {sin,cos,pow}=Math
function mountain(x,z){
 const ridge=Math.min(1,Math.abs(x)*2.5)
 return ridge*(.14+.06*sin(x*8+z*4)+.04*sin(x*17-z*8)+.018*cos(x*51+z*19)+.009*sin(x*115+z*47)+.005*cos(x*216-z*69))
}
landscape=function(t){
 if(!w||!h)return
 ctx.clearRect(0,0,w,h)
 const center=w*(.5+.18*sin(2*t))
 document.querySelector('.sun').style.left=center+'px'
 for(let i=0;i<118;i++){
 const u=i/117,z=t*1.6+u*3
 const baseline=h*(.628+u*u*.46)
 const bend=sin(z*4)*u*w*.16
 const mid=center+bend
 const step=Math.max(2,w/550)
 ctx.beginPath()
 ctx.moveTo(-2,h)
 for(let px=-2;px<=w+step;px+=step){
 const x=(px-mid)/w
 const y=baseline-h*mountain(x,z)*(1-u*.58)
 ctx.lineTo(px,y)
 }
 ctx.lineTo(w+step,h);ctx.closePath()
 ctx.fillStyle='hsl('+(161+u*10)+' 55% '+(4+33*Math.exp(-u*6))+'%)'
 ctx.fill()
 ctx.strokeStyle='rgba(153,255,158,'+(.085+.14*(1-u))+')'
 ctx.lineWidth=.72;ctx.stroke()
 }
 ctx.globalCompositeOperation='lighter'
 for(let j=0;j<20;j++){
 ctx.beginPath()
 for(let i=0;i<=200;i++){
 const u=i/200,z=t*1.6+u*3
 ctx.lineTo(center+sin(z*4)*u*w*.16+(j-10)*w*.009*u*u,h*(.628+u*u*.46))
 }
 ctx.strokeStyle=j%5===0?'#96ff8480':'#3ffa5338';ctx.lineWidth=j%5===0?1.6:.8;ctx.stroke()
 }
 ctx.globalCompositeOperation='source-over'
 const g=ctx.createLinearGradient(0,.68*h,0,h)
 g.addColorStop(0,'transparent');g.addColorStop(1,'#010908ed');ctx.fillStyle=g;ctx.fillRect(0,0,w,h)
}
new ResizeObserver(()=>{w=el.width=el.clientWidth;h=el.height=el.clientHeight;landscape(pos)}).observe(el)
