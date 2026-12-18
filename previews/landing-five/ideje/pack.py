from pathlib import Path as P
import base64,json,sys
def b64(path):return base64.b64encode(P(path).read_bytes()).decode()
items=[('Karta','ideje/karta/index'),('Razgovor','ideje/razgovor/index'),('Plakat','astra/a/index'),('Film','restart/film'),('Iskre','sparks'),('Obzor','cinema/obzor'),('Nova','studio/nova')]
order=list(range(len(items)))
def thumbnail(i,w):
 path=f'izbor/{[0,1,2,3,5][i-2]}-{w}.jpg' if i>=2 else f'ideje/{items[i][0].lower()}{w}.jpg'
 return b64(path)
labels=[items[i][0] for i in order]
pages=[b64(items[i][1]+'.html') for i in order]
tiles=''.join(f'<button class="tile" data-i="{n}"><span>{items[i][0]} <i>↗</i></span><img alt="{items[i][0]}" src="data:image/jpeg;base64,{thumbnail(i,1440)}"><img alt="{items[i][0]} na mobitelu" src="data:image/jpeg;base64,{thumbnail(i,375)}"></button>' for n,i in enumerate(order))
style='''*{box-sizing:border-box}body{margin:0;font:14px system-ui}nav,section{display:flex;align-items:center;gap:6px;flex-wrap:wrap}button{font:inherit;background:transparent;color:inherit;cursor:pointer;border:1px solid #87878766;border-radius:8px;padding:8px 14px}button:hover,.tile:focus-visible{border-color:#74cb59}button[aria-pressed=true]{background:#afff88;color:#091909}main{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}span{display:flex;justify-content:space-between;font-weight:600;padding:8px 0}i{font-style:normal}.tile{border:0;padding:0;min-width:0}.tile img{display:block;width:100%;border-radius:7px}.tile img+img,body.mobile .tile img:first-of-type,[hidden]{display:none!important}body.mobile .tile img+img{display:block!important}body.mobile main{grid-template-columns:repeat(3,minmax(0,1fr))}nav{margin-bottom:10px}section{margin-left:auto}@media(max-width:670px){main,body.mobile main{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}button{font-size:13px;padding:8px}section{margin-left:0}}'''
start='''<!doctype html><html lang="hr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>BuildMore | Izbor</title><style>'''+style
switch='''const modes=document.querySelectorAll('[data-mode]');modes.forEach((b,i)=>b.onclick=()=>{document.body.classList.toggle('mobile',!!i);modes.forEach(t=>t.setAttribute('aria-pressed',t===b))});'''
tabs='<nav><button data-mode aria-pressed="true">Računalo</button><button data-mode>Mobitel</button>'
P('ideje/Pregled.html').write_text(start+'''main.zoom{display:block!important}main.zoom button:not(.chosen){display:none}main.zoom button{display:block;width:100%}body.mobile main.zoom button{max-width:320px;margin:auto}</style></head><body>'''+tabs+'</nav><main>'+tiles+'</main><script>'+switch+'''document.querySelectorAll('.tile').forEach(b=>b.onclick=()=>{b.classList.toggle('chosen');document.querySelector('main').classList.toggle('zoom')})</script></body></html>''')
P('ideje/BuildMore.html').write_text(start+'''body{background:#101310;color:#f5fff5;padding:16px}nav{margin-bottom:14px}article{display:flex;gap:8px;height:calc(100dvh - 92px)}iframe{flex:1;min-width:0;height:100%;border:none;background:black}body.mobile iframe{max-width:375px;max-height:812px}article{justify-content:center}.pick .tile[aria-pressed=true]{background:none;color:#b1fa80}.pick .tile[aria-pressed=true] img{outline:3px solid #b1fa80}select{font:inherit;padding:8px;border-radius:8px;background:#1f281e;color:white}body:has(article:not([hidden])) [data-mode]{display:none}@media(max-width:670px){body{padding:8px}article{height:calc(100dvh - 110px)}article:has(iframe+iframe){flex-direction:column}iframe{min-height:0;width:100%}}''' + P('izbor/switcher.css').read_text() + '''</style></head><body>'''+tabs+'''<section><button id="pair">Usporedi dvije</button></section></nav><main>'''+tiles+'''</main><article hidden></article><script>'''+switch+'''
const names='''+json.dumps(labels)+''',pages='''+json.dumps(pages)+''';
const grid=document.querySelector("main"),stage=document.querySelector("article"),controls=document.querySelector("section"),pair=document.querySelector("#pair")
let selection=[]
pair.onclick=()=>{grid.classList.toggle("pick");selection=[];pair.textContent=grid.classList.contains("pick")?"Odaberi dvije · Odustani":"Usporedi dvije";grid.querySelectorAll("button").forEach(t=>t.removeAttribute("aria-pressed"))}
function display(f,i){
 f.title=names[i]
 f.srcdoc=new TextDecoder().decode(Uint8Array.from(atob(pages[i]),c=>c.charCodeAt(0))).replace(/<head>/i,'<head><base href="about:srcdoc">')
}
''' + P('izbor/switcher.js').read_text() + '''
function openPages(group){
 document.body.classList.toggle('single',group.length===1)
 window.scrollTo(0,0)
 grid.hidden=true;stage.hidden=false
 const back=document.createElement('button');back.textContent='← Sve verzije';controls.replaceChildren(back)
 back.onclick=()=>{document.body.classList.remove("single");stage.hidden=true;stage.replaceChildren();grid.hidden=false;controls.replaceChildren(pair);grid.classList.remove('pick');pair.textContent='Usporedi dvije';selection=[];grid.querySelectorAll("button").forEach(t=>t.removeAttribute("aria-pressed"))}
 group.forEach(i=>{
 const list=document.createElement("select"),f=document.createElement("iframe")
 list.setAttribute("aria-label","Verzija "+(stage.children.length+1))
 names.forEach((n,j)=>list.add(new Option(n,j,false,i===j)))
 controls.append(list);stage.append(f);display(f,i);list.onchange=()=>display(f,list.selectedIndex)
 if(group.length===1)addSwitcher(back,list)
 })
}
grid.querySelectorAll('button').forEach((t,i)=>t.onclick=()=>{
 if(!grid.classList.contains('pick'))return openPages([i])
 selection=selection.includes(i)?[]:[...selection,i];t.setAttribute('aria-pressed',selection.includes(i))
 if(selection.length===2)openPages(selection)
})
</script></body></html>''')
