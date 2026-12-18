from pathlib import Path
import base64,io
from PIL import Image
def jpg(n,w):
 im=Image.open(n+str(w)+'.jpg')
 im.thumbnail((1024,650) if w==1440 else (360,800))
 buf=io.BytesIO()
 im.save(buf,'JPEG',quality=90)
 return 'data:image/jpeg;base64,'+base64.b64encode(buf.getvalue()).decode()
items=[('nova','Nova','Prsten iskri uokviruje ime. Najbliže izvornim Iskrama. Za moj izbor presudilo je što pogled odmah pada na BuildMore, čak i na mobitelu.'),('ulaz','Ulaz','Ulaznica spaja datum, dvoranu i besplatnu prijavu. Raspored nastavlja isti motiv kroz tri odvojene dnevne karte.'),('val','Svila','Svjetlosna vrpca mijenja oblik s pokretom miša. Kurziv i prozračan raspored daju više prostora priči o susretu studenata i inženjera.'),('radar','Radar','Točke u mreži prate ideju traženja uzoraka u podacima. Tema dolazi prije opisa događaja, a raspored se čita kao dnevnik rada.'),('kosara','Košara','Košara odmah upućuje na cijene u trgovinama. Odabrao bih je za objave o zadatku. Iznos na etiketi odnosi se na cijenu sudjelovanja.')]
buttons=''.join(f'<button aria-pressed="{str(i==0).lower()}">{label}</button>' for i,(_,label,_) in enumerate(items))
pages=''.join(f'''<section {'' if i==0 else 'hidden'}><div><img src="{jpg(n,1440)}" alt="{label} na računalu"><img src="{jpg(n,375)}" alt="{label} na mobitelu"></div><p>{desc}</p></section>''' for i,(n,label,desc) in enumerate(items))
Path('Pregled.html').write_text('''<!doctype html><html lang="hr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>BuildMore | Pet smjerova za Iskre</title><style>
body{font:15px/1.45 var(--font-sans,system-ui);margin:0 auto;max-width:1120px;color:var(--foreground,inherit)}nav{display:flex;gap:4px;margin-bottom:12px}button{background:transparent;color:inherit;flex:1;padding:10px 0;border-radius:8px;cursor:pointer;border:1px solid var(--border,#91999177);font:bold 14px system-ui}button[aria-pressed=true]{background:#afff88;color:#071006;border-color:#afff88}section div{display:grid;grid-template-columns:3.47fr 1fr;gap:8px}img{width:100%;border-radius:8px}p{margin:12px 0}article{border-top:1px solid var(--border,#85858555);font-size:14px}a{color:inherit;text-underline-offset:3px}h3{margin:14px 0 0} @media(max-width:500px){button{font-size:12px}section div{grid-template-columns:1fr}img+img{width:59%;margin:auto}}
</style></head><body><nav>'''+buttons+'''</nav>'''+pages+'''<article><h3>Što smo preuzeli iz istraživanja</h3>
<p><a href="https://pennapps.com/">PennApps</a> odmah pokazuje datum, mjesto i prijavu. Na BuildMoreu smo uz to istaknuli veličinu tima i besplatno sudjelovanje. Kao na <a href="https://codeplay.hr/">CODEPLAY-u</a>, raspored se vidi bez otvaranja PDF-a.</p>
<p><a href="https://jobfair.fer.unizg.hr/about">Job Fair na FER-u</a> opisuje kako se studenti i tvrtke upoznaju. <a href="https://www.ecopiatech.com/resources/blog/hack-the-north-2019">Ecopia</a> opisuje kako je njihov mentor pomagao timovima. Zato partneru predlažemo da s ekipom pregleda kod koji je napisao AI. Radionicu, posjet laboratoriju ili žiri dogovara s organizatorom.</p>
<p><a href="https://treehacks.com/">TreeHacks</a> povezuje ilustraciju s temom događaja. Svaka verzija ovdje ima jedan glavni motiv, a tekst i poveznice rade i uz smanjeno kretanje. Prema <a href="https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas">MDN-ovim preporukama za Canvas</a> ograničili smo dodatno iscrtavanje. Kad motiv izađe iz kadra, njegovo se platno prestaje iscrtavati.</p>
<p>Ovo su prijedlozi dizajna. Još nismo mjerili kako utječu na broj prijava.</p></article>
<script>const tabs=document.querySelectorAll('button');tabs.forEach((b,i)=>b.onclick=()=>{tabs.forEach(t=>t.setAttribute('aria-pressed',t===b));document.querySelectorAll('section').forEach((s,j)=>s.hidden=i!==j)})</script></body></html>''')
