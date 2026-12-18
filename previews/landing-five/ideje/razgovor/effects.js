const orb=$('#orb'),ctx=orb.getContext('2d'),field=$('#field'),pen=field.getContext('2d')
let w,h,dots=[],last=0,burst=-1,x=0,y=0,px=0,py=0,visible=true,frame=0,scroll=scrollY,trail=0
function size(){
 w=field.width=innerWidth;h=field.height=innerHeight
 dots=Array.from({length:Math.min(800,Math.round(w*h/1600))},()=>({x:Math.random()*w,y:Math.random()*h,a:Math.random()*6,v:Math.random()*.55+.1}))
 if(reduced.matches)paint(0)
}
function mascot(t){
 ctx.clearRect(0,0,640,640);ctx.save();ctx.translate(320,320)
 const glow=ctx.createRadialGradient(0,0,35,0,0,313)
 ;['#051c14','#073f28','#22f37659','#42ff7900'].forEach((c,i)=>glow.addColorStop([0,.47,.68,1][i],c))
 ctx.fillStyle=glow;ctx.fillRect(-320,-320,640,640)
 ctx.globalCompositeOperation='lighter'
 for(let j=0;j<64;j++){
 const u=j/63
 ctx.beginPath()
 for(let i=0;i<=180;i++){
 const a=i/180*2*Math.PI
 const r=174+u*48+19*Math.sin(3*a+t*1.35+u*4)+13*Math.cos(5*a+u*3-t)
 ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r)
 }
 ctx.closePath();ctx.lineWidth=j%8?1.5:3
 ctx.strokeStyle=j%3?'#3fff7840':'#91ffce6b';ctx.stroke()
 }
 ctx.translate(24*px,20*py)
 ctx.fillStyle='#beff9d';ctx.shadowColor='#77ff87';ctx.shadowBlur=28
 const blink=1-.91*Math.pow(Math.max(0,Math.sin(t*1.4)),88)
 for(const d of [-1,1]){
 ctx.beginPath();ctx.roundRect(d*53-17,-14-45*blink,34,90*blink,17);ctx.fill()
 }
 ctx.lineWidth=12;ctx.lineCap='round';ctx.strokeStyle='#d4ffba'
 ctx.beginPath();ctx.arc(0,8,56,.29*Math.PI,.71*Math.PI);ctx.stroke();ctx.restore()
}
function paint(ms){
 if(!reduced.matches&&!document.hidden)frame=requestAnimationFrame(paint)
 if(ms&&ms-last<32)return
 const dt=Math.max(0,Math.min(2,(ms-last)/16.67));last=ms
 const t=ms*.001
 if(visible)mascot(t)
 trail=Math.min(h,Math.max(-h,trail+scrollY-scroll))*.84;scroll=scrollY
 pen.clearRect(0,0,w,h)
 for(const d of dots){
 const dx=x-d.x,dy=y-d.y
 const force=ms<burst?.068:0
 const vx=dt*(.24*Math.sin(d.a+t)+force*dx),vy=dt*(-d.v+force*dy)
 d.x=(d.x+vx+w)%w;d.y=(d.y+vy+h)%h
 const top=d.y-trail*d.v
 pen.beginPath();pen.moveTo(d.x,top);pen.lineTo(d.x-1-vx*.45,top+1+d.v*3-vy*.45+trail*.03)
 pen.strokeStyle='rgba(114,255,140,'+(d.v*(.58+.3*Math.sin(t+d.a)))+')'
 pen.stroke()
 }
}
function restart(){cancelAnimationFrame(frame);last=0;paint(0)}
addEventListener('pointermove',e=>{px=e.clientX/w-.5;py=e.clientY/h-.5})
addEventListener('pointerdown',e=>{if(reduced.matches)return;x=e.clientX;y=e.clientY;burst=performance.now()+185},{passive:true,capture:true})
orb.onclick=()=>ask('idea')
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting}).observe(orb)
addEventListener('resize',size)
document.addEventListener('visibilitychange',restart)
reduced.addEventListener('change',restart)
size();restart()
