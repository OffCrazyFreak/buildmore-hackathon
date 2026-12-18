const land=$('.land'), pins=[...land.querySelectorAll('.city')]
const compact=matchMedia('(max-width: 760px), (hover: none), (pointer: coarse)')
const saved=new Set()
let over=null, focused=null
function placeCities(){
 const points=[]
 for(const pin of pins){
  const x=parseFloat(pin.style.left)*land.clientWidth/100
  const y=parseFloat(pin.style.top)*land.clientHeight/100
  let dx=0,dy=0
  if(!compact.matches){
   const min=pin.offsetWidth+3
   for(let r=1;points.some(([u,v])=>Math.hypot(u-x-dx,v-y-dy)<min);r++){
    dx=Math.cos(r*2.4)*r*.35
    dy=Math.sin(r*2.4)*r*.35
   }
  }
  pin.style.marginLeft=dx+'px'
  pin.style.marginTop=dy+'px'
  points.push([x+dx,y+dy])
 }
 arrange()
}
function arrange(){
 const w=land.clientWidth,h=land.clientHeight
 const visible=compact.matches?pins.slice(0,6):[...new Set([...saved,over,focused].filter(Boolean))]
 if(!visible.length)visible.push(pins[0],pins[1],pins[4])
 const taken=[],lines=[]
 const positions=pins.map(pin=>[pin.offsetLeft,pin.offsetTop])
 for(const pin of pins){
  pin.nextElementSibling.hidden=!visible.includes(pin)
  pin.classList.toggle('lit',visible.includes(pin))
 }
 for(const pin of visible){
  const card=pin.nextElementSibling
  const x=pin.offsetLeft,y=pin.offsetTop,a=card.offsetWidth,b=card.offsetHeight
  const options=[]
  for(let dist=13;dist<h;dist+=12){
   for(const [dx,dy] of [[0,-1],[-1,-1],[1,-1],[-1,0],[1,0],[0,1],[-1,1],[1,1]]){
    const l=Math.max(0,Math.min(w-a,x-a/2+dx*(a/2+dist)))
    const t=Math.max(0,Math.min(h-b,y-b/2+dy*(b/2+dist)))
    if(t+b>h*.49&&t<h*.72&&l+a>w*.655)continue
    if(taken.some(([left,top,right,bottom])=>l<right+4&&l+a+4>left&&t<bottom+4&&t+b+4>top))continue
    const hits=positions.filter(([u,v])=>u>l-5&&u<l+a+5&&v>t-5&&v<t+b+5).length
    options.push({l,t,cost:hits*26+Math.hypot(x-l-a/2,y-t-b/2)+(dy===-1?0:8)})
   }
   if(options.some(o=>o.cost<dist+30))break
  }
  const {l,t}=options.sort((a,b)=>a.cost-b.cost)[0]||{l:0,t:0}
  taken.push([l,t,l+a,t+b])
  card.style.left=l+'px'
  card.style.top=t+'px'
  lines.push('<line x1="'+x+'" y1="'+y+'" x2="'+(l+a/2)+'" y2="'+(t+b/2)+'"/>')
 }
 $('.leaders').innerHTML=lines.join('')
}
function mode(){
 over=focused=null
 for(const pin of pins)pin.disabled=compact.matches
 placeCities()
}
pins.forEach(pin=>{
 pin.onpointerenter=e=>{if(!compact.matches&&e.pointerType!=='touch'){over=pin;arrange()}}
 pin.onpointerleave=()=>{over=null;arrange()}
 pin.onfocus=()=>{if(pin.matches(':focus-visible')){focused=pin;arrange()}}
 pin.onblur=()=>{focused=null;arrange()}
 pin.onclick=()=>{
  if(compact.matches)return
  if(saved.has(pin))saved.delete(pin)
  else saved.add(pin)
  pin.setAttribute('aria-pressed',saved.has(pin))
  arrange()
 }
})
function showPrices(){
 const item=goods[step%goods.length],online=Math.floor(step/goods.length)%2
 const prices=item[online+1]
 pins.forEach((pin,i)=>{
  const price=euro(prices[i]??Math.round(prices[i%6]*(.91+((i*17+step*3)%19)/100)))
  pin.nextElementSibling.querySelector('b').textContent=price
  pin.setAttribute('aria-label',pin.dataset.name+', '+item[0]+', '+price)
 })
 $('.product').textContent=item[0]
 $('.mode').textContent=online?'Web trgovina':'U trgovini'
 arrange()
}
showPrices()
mode()
compact.addEventListener('change',mode)
new ResizeObserver(placeCities).observe(land)
document.fonts.ready.then(arrange)
new IntersectionObserver(([entry])=>running=entry.isIntersecting).observe(atlas)
setInterval(()=>{if(!document.hidden&&running){step=(step+1)%(goods.length*2);showPrices()}},4200)
