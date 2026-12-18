;(() => {
const el=document.querySelector('#visual')
if(!el)return
const c=el.getContext('2d'), mode=document.body.classList[1], {cos,sin,PI}=Math,tau=2*PI
let w,h,x=0,y=0,tx=0,ty=0,visible=false,raf=0,then=0
const still=matchMedia('(prefers-reduced-motion: reduce)')
let seed=999
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
function line(points,color,width=1){
 c.beginPath()
 points.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b))
 c.lineWidth=width;c.strokeStyle=color;c.stroke()
}
function nova(t){
 const r=Math.min(w*.37,h*.39)
 c.translate(x*14,y*9)
 c.rotate(t*.032)
 const glow=c.createRadialGradient(0,0,r*.62,0,0,r*1.72)
 ;['#0000','#02481580','#65fe7399','#20db4550','#09741130','#0000'].forEach((col,i)=>glow.addColorStop([0,.27,.347,.40,.65,1][i],col))
 c.fillStyle=glow;c.fillRect(-2*r,-2*r,4*r,4*r)
 c.globalCompositeOperation='lighter'
 for(let i=0;i<4200;i++){
 const a=tau*rand(),s=sin(a*8+t*.56)*sin(a*3-t*.18),d=r*(1+rand()**3*.65*(.7+.3*s)),b=d+rand()**5*r*.32
 line([[d*cos(a),d*sin(a)],[b*cos(a+.006),b*sin(a+.006)]],i%5?'#29ed5927':'#9bffb567',rand()*1.3)
 }
 for(let i=0;i<8500;i++){
 const a=tau*rand(), d=r*(1+rand()**3*.31+.013*sin(a*22+t)*cos(7*a-t)),z=.45+rand()*1.9
 c.fillStyle=i%4?'#49ed697d':'#ebffb7d9'
 c.fillRect(d*cos(a),d*sin(a),z,z)
 }
}
function val(t){
 c.scale(w/630,h/580)
 c.rotate(-.27+x*.08)
 c.globalCompositeOperation='lighter'
 for(let j=0;j<175;j++){
 const u=j/174,p=[]
 for(let i=0;i<=220;i++){
 const a=i/220*tau, b=2*a+t*.34+u*2.9+x*.48, d=181+76*cos(b)
 p.push([d*cos(a)+57*sin(b)+50*sin(2*a),d*sin(a)+67*cos(b*2-a)+y*16*cos(a)])
 }
 const color=c.createLinearGradient(-264,-190,245,190)
 color.addColorStop(0,'#2bf78126');color.addColorStop(.33,'#52dba760');color.addColorStop(.55,'#d7ff8f9e');color.addColorStop(.74,'#33ed6a46');color.addColorStop(1,'#93ffdaaa')
 line(p,color,j%12===0?1.7:.75)
 }
}
function radar(t){
 const r=Math.min(w,h)*.43
 c.scale(r,r)
 for(let i=1;i<=5;i++){
 c.strokeStyle='#84ff8344';c.lineWidth=.002;c.beginPath();c.arc(0,0,i/5,0,tau);c.stroke()
 }
 for(let i=0;i<120;i++){
 const a=tau*i/120,d=i%5?.976:.94
 line([[cos(a)*d,sin(a)*d],[cos(a),sin(a)]],'#81ff91a9',.004)
 }
 const rot=t*.29+x*.5
 for(let j=0;j<46;j++){
 const b=tau*j/46
 for(let i=0;i<110;i++){
 const a=tau*i/110, q=.53+.23*cos(b+3*a),u=q*cos(a),v=q*sin(a),z=.26*sin(b+3*a)+.17*sin(a*3+t)
 const k=v*cos(rot)+z*sin(rot),l=v*sin(rot)-z*cos(rot),s=.006+.009*(l+.7)
 c.fillStyle=l>.32?'#e1ff9f':l>-.05?'#56f960':'#178848'
 c.fillRect(u*.8+k*.6,-.6*u+.8*k+y*.1,s,s)
 }}
 c.rotate(t*.42);line([[0,0],[1,0]],'#aaff8888',.003)
}
function basket(t){
 const s=Math.min(w/510,h/465)
 c.scale(s,s);c.translate(0,-5+6*sin(t*1.4));c.rotate(-.14)
 const a=.56+.2*sin(t*.7)+x*.25
 function project(X,Y,Z){
 const d=Z*cos(a)+X*sin(a),f=920/(920-d)
 return [(X*cos(a)-Z*sin(a))*f,(Y*.92+d*(.34+y*.08))*f]
 }
 function wire(points,size=3){
 const path=points.map(p=>project(...p))
 line(path,'#061b10',size)
 if(size>4)line(path.map(([a,b])=>[a,b-1]),'#477236',size*.27)
 }
 c.lineJoin='round';c.lineCap='round'
 for(let j=0;j<=8;j++){
 const u=j/8,X=151-28*u,Z=89-20*u,Y=-36+128*u
 wire([[-X,Y,-Z],[X,Y,-Z],[X,Y,Z],[-X,Y,Z],[-X,Y,-Z]],j==0?10:j==8?7:2)
 }
 for(let i=-9;i<=9;i++){
 const u=i/9
 wire([[151*u,-36,-89],[123*u,92,-69],[123*u,92,69],[151*u,-36,89]])
 }
 for(let d of [-1,1]){
 for(let i=-5;i<=5;i++)wire([[151*d,-36,i*17.8],[123*d,92,i*13.8]])
 wire([[80*d,-36,-89],[14*d,-145,-76],[14*d,-145,76],[80*d,-36,89]],9)
 wire([[14*d,-145,-53],[14*d,-145,53]],17)
 }
}
function paint(ms){
 raf=0
 if(!visible||document.hidden||!w||!h)return
 if(!still.matches)raf=requestAnimationFrame(paint)
 if(ms&&ms-then<33)return
 then=ms;seed=999;x+=.12*(tx-x);y+=.12*(ty-y)
 c.clearRect(0,0,w,h);c.save();c.translate(w/2,h/2)
 ;({nova,val,radar,kosara:basket})[mode](still.matches?0:ms*.001)
 c.restore()
}
function restart(){
 cancelAnimationFrame(raf);paint(0)
}
window.addEventListener('pointermove',e=>{tx=e.clientX/innerWidth-.5;ty=e.clientY/innerHeight-.5},{passive:true})
new ResizeObserver(()=>{
 w=el.clientWidth;h=el.clientHeight
 const ratio=Math.min(1.6,devicePixelRatio)
 el.width=w*ratio;el.height=h*ratio;c.setTransform(ratio,0,0,ratio,0,0);restart()
}).observe(el)
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;restart()}).observe(el)
document.addEventListener('visibilitychange',restart)
still.addEventListener('change',restart)
})()
