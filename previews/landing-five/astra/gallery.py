from pathlib import Path
from PIL import Image
import io,base64
def image(file,width):
 im=Image.open(file)
 im.thumbnail((width,1000))
 data=io.BytesIO()
 im.save(data,'JPEG',quality=90)
 return 'data:image/jpeg;base64,'+base64.b64encode(data.getvalue()).decode()
out='''<!doctype html><html lang="hr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>BuildMore / Astra</title>
<style>body{margin:0 auto;max-width:1220px;font:14px system-ui}nav{display:flex;gap:6px;margin-bottom:10px}
button{color:inherit;min-height:40px;padding:4px 8px;cursor:pointer;background:transparent;border:1px solid var(--border,#9997);border-radius:8px;font:inherit;flex:1}
button[aria-pressed=true]{background:#b9fa84;color:#0c1a08;font-weight:bold}section{display:grid;grid-template-columns:3.47fr 1fr;gap:8px}
img{display:block;width:100%;border-radius:6px}section[hidden]{display:none}
@media(max-width:500px){button{font-size:12px;padding:0 3px}section{grid-template-columns:1fr}img+img{width:64%;margin:auto}}</style></head><body>
<nav><button aria-pressed="true">A · Plakat</button><button>B · Konzola</button><button>C · Market</button></nav>'''
for i,d in enumerate('abc'):
 out+=f'<section {"hidden" if i else ""}><img alt="Računalo" src="{image(d+"1440.jpg",1200)}"><img alt="Mobitel" src="{image(d+"375.jpg",375)}"></section>'
out+='''<script>const bs=document.querySelectorAll('button');bs.forEach((b,i)=>b.onclick=()=>{bs.forEach(k=>k.setAttribute('aria-pressed',k===b));document.querySelectorAll('section').forEach((s,j)=>s.hidden=i!==j)})</script></body></html>'''
Path('Pregled.html').write_text(out)
