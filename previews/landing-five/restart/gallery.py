from pathlib import Path
import base64,io
from PIL import Image
def jpg(n,w):
 im=Image.open(n+str(w)+'.jpg')
 im.thumbnail((1024,650) if w==1440 else (360,800))
 buf=io.BytesIO()
 im.save(buf,'JPEG',quality=90)
 return 'data:image/jpeg;base64,'+base64.b64encode(buf.getvalue()).decode()
items=[('film','Film','Fotografija nosi naslovnicu. Pomakni se kroz poglavlja do rasporeda u obliku filmske trake.'),('desk','Stol','Otvori mapu sa zadatkom ili rasporedom. Zatvori prozor tipkom Esc ili klikom na križić.'),('list','List','Prelistaj studentske novine. Naslovno pitanje vodi u temu, a zatim u priču o hackathonu.'),('ruta','Ruta','Odaberi postaju na karti ili se pomiči kroz program. Na računalu karta prati gdje se nalaziš.'),('poruke','Poruke','Odaberi pitanje i otvori odgovor u razgovoru. Sve su poruke unaprijed napisane.')]
buttons=''.join(f'<button aria-pressed="{str(i==0).lower()}">{label}</button>' for i,(_,label,_) in enumerate(items))
pages=''.join(f'''<section {'' if i==0 else 'hidden'}><div><img src="{jpg(n,1440)}" alt="{label} na računalu"><img src="{jpg(n,375)}" alt="{label} na mobitelu"></div><p>{desc}</p></section>''' for i,(n,label,desc) in enumerate(items))
Path('Pregled.html').write_text('''<!doctype html><html lang="hr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>BuildMore | Pet smjerova za Iskre</title><style>
body{font:15px/1.45 var(--font-sans,system-ui);margin:0 auto;max-width:1120px;color:var(--foreground,inherit)}nav{display:flex;gap:4px;margin-bottom:12px}button{background:transparent;color:inherit;flex:1;padding:10px 0;border-radius:8px;cursor:pointer;border:1px solid var(--border,#91999177);font:bold 14px system-ui}button[aria-pressed=true]{background:#afff88;color:#071006;border-color:#afff88}section div{display:grid;grid-template-columns:3.47fr 1fr;gap:8px}img{width:100%;border-radius:8px}p{margin:12px 0}article{border-top:1px solid var(--border,#85858555);font-size:14px}a{color:inherit;text-underline-offset:3px}h3{margin:14px 0 0} @media(max-width:500px){button{font-size:12px}section div{grid-template-columns:1fr}img+img{width:59%;margin:auto}}
</style></head><body><nav>'''+buttons+'''</nav>'''+pages+'''<script>const tabs=document.querySelectorAll('button');tabs.forEach((b,i)=>b.onclick=()=>{tabs.forEach(t=>t.setAttribute('aria-pressed',t===b));document.querySelectorAll('section').forEach((s,j)=>s.hidden=i!==j)})</script></body></html>''')
