from pathlib import Path as P
from base64 import b64encode
import os,re
os.chdir(P(__file__).resolve().parents[1])
root=P('maketa')
points=[('B · B5','-25,9.6,0'),('A · A-201 i A-202','17,15.8,0'),('C','-72,50,0'),('D','74,16,6'),('Glavni ulaz','-25,1,35')]
labels=''.join(f'<button type="button" aria-label="Približi {label}" class="fer-pin {"hot" if j in (0,1,4) else ""}" data-xyz="{coords}" {"data-entry=1" if j==4 else ""}><i></i><span>{label}</span></button>' for j,(label,coords) in enumerate(points))
tools=''.join(f'<button type="button" data-view="{key}" aria-label="{label}" title="{label}">{icon}</button>' for key,icon,label in [('left','Lijevo','Okreni ulijevo'),('right','Desno','Okreni udesno'),('minus','−','Udalji'),('plus','+','Približi'),('top','Odozgo','Pogled odozgo'),('home','Unska','Vrati pogled iz Unske'),('large','Proširi','Promijeni veličinu prikaza')])
import sys
for name in sys.argv[1:] or ['atlas']:
 if name!='atlas':continue
 path=P(name+'/index.html')
 html=path.read_text()
 if name=='atlas' and 'atlas-night' not in html.split('<body')[1][:70]:html=html.replace('<body','<body class="atlas-night"',1)
 html=html.replace("document.querySelectorAll('dialog').forEach", "document.querySelectorAll('dialog:not(.fer-world dialog)').forEach")
 start=html.index('<div class="model">')
 end=html.index('<div class="agenda">',start)
 if name in ('jutro','ponoc') and '<div class="venue">' in html[:start]:end-=len('</div>')
 link=re.search('<a class="source".*?</a>',html[start:end],re.S)[0]
 still=root/('day.webp' if name=='jutro' else 'night.webp')
 photo='<img class="fer-still" alt="Zgrade FER-a iz Unske" src="data:image/webp;base64,'+b64encode(still.read_bytes()).decode()+'">' if still.exists() else ''
 html=html[:start]+f'<div class="model"><div class="fer-world"><div class="fer-stage">{photo}<canvas aria-label="3D model FER-a. Povuci za okretanje ili koristi gumbe ispod prikaza."></canvas>{labels}</div><div class="fer-tools">{tools}</div><dialog aria-label="Povećani model FER-a"></dialog>{link}</div></div>'+html[end:]
 html=re.sub('<!--fer-start-->.*?<!--fer-end-->','',html,flags=re.S)
 css=(root/'view.css').read_text()
 script=(root/'scene.js').read_text()
 html=html.replace('</body>',f'<!--fer-start--><style>.model:has(.fer-world){{max-width:100%}}{css}</style><script>{script}</script><!--fer-end--></body>')
 path.write_text(html)
