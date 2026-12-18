from pack import names,shot,P,json
parts='home about theme schedule partners faq apply'.split()
labels='Početak|O vikendu|Tema|Raspored|Partneri|Pitanja|Prijava'.split('|')
data=[[shot(n,1440,p,630) for p in parts] for n in names]
doc='''<!doctype html><html lang="hr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>BuildMore | Pregled sekcija</title><style>
body{margin:0 auto;max-width:1450px;font:14px system-ui}
nav{display:flex;flex-wrap:wrap;gap:4px;padding-bottom:12px}
button{color:inherit;font:inherit;cursor:pointer;background:transparent;border:1px solid #8886;border-radius:8px;padding:8px 10px;flex:auto}
button[aria-pressed=true]{color:#10210a;background:#abfc88}
main{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
main button{border:0;text-align:left;padding:0}
main button:last-child{grid-column:span 2;width:50%;margin:auto}
img{display:block;width:100%;margin-top:5px;border-radius:7px}
main.expanded{display:block}main.expanded button{width:100%;margin:0}
@media(max-width:500px){button{font-size:12px}main{gap:9px}}
</style></head><body><nav>'''+''.join('<button>'+s+'</button>' for s in labels)+'''</nav><main>'''+''.join('<button>'+n.capitalize()+'<img alt=""></button>' for n in names)+'''</main>
<script>const photos='''+json.dumps(data)+''';
const tabs=document.querySelectorAll('nav button'),tiles=document.querySelectorAll('main button');
function choose(i){
 tabs.forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
 tiles.forEach((b,j)=>b.querySelector('img').src=photos[j][i])
}
tabs.forEach((b,i)=>b.onclick=()=>choose(i))
tiles.forEach(b=>b.onclick=()=>{const open=document.querySelector('main').classList.toggle('expanded');tiles.forEach(t=>t.hidden=open&&t!==b)})
choose(3)
</script></body></html>'''
P('Pregled.html').write_text(doc)
