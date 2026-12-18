from pathlib import Path as P
import re,json,os
from campus import campus
os.chdir(P(__file__).resolve().parents[1])
s=P('karta/index.html').read_text()
def swap(a,b,new):
 global s
 start=s.index(a)
 s=s[:start]+new+s[s.index(b,start):]
s=re.sub('<div class="label">0[1-6] [^<]+</div>','',s)
s=s.replace(' Životopise ćemo tražiti kasnije.','').replace('Prijavi se <svg','Isprobaj prijavu <svg')
s=s.replace('Primjer &nbsp; / &nbsp; sok od jabuke','Sok od jabuke').replace('Promijeni količinu soka<input','Količina soka <output id="litres"></output><input').replace("const cents=Math.round(120000/ml)","const cents=Math.round(120000/ml)\n $('#litres').textContent=ml+' ml'").replace("Kako bi tvoj alat to uočio?","")
s=s.replace('Oba pakiranja koštaju 1,20 €.','Svako pakiranje košta 1,20 €.')
s=s.replace('<div class="meta">Studentski AI hackathon</div>','<div class="meta">Studentski AI hackathon</div>').replace('</span></h1>','</span></h1><div class="motto">Prompt · Review · Ship · Repeat</div>')
s=s.replace('Koliko daleko možeš stići s AI agentima za jedan vikend? Isprobaj na otvorenim podacima o cijenama u Hrvatskoj.','Zamisli što ti se čini preambiciozno za jedan vikend. Uz AI agente i javne cjenike pokušaj to napraviti na FER-u ili od kuće.')
days=re.findall(r'<dl(?: hidden)?>(.*?)</dl>',s.split('class="diary"')[1].split('</section>')[0])
assert len(days)==3
timeline=''.join(f'<div><h3>{name} <time>{15+i}.01.</time></h3><dl>{day}</dl></div>' for i,(name,day) in enumerate(zip(['Petak','Subota','Nedjelja'],days)))
swap('<div class="route">','<p class="aside">','<div class="route"><div class="model">'+campus()+'<a class="source" href="https://www.unizg.hr/fileadmin/rektorat/Novosti_press/Vijesti/Sastavnice/FER/FER_-_karta_Dvorana_D.pdf" target="_blank" rel="noopener">Plan FER-a ↗</a></div><div class="agenda">'+timeline+'</div></div>')
swap("switcher('.days'","function juice()",'')
def xy(lon,lat):
 return round((float(lon)-12.8)*79,1),round((47.03-float(lat))*110,1)
outline=''.join('M'+' '.join('%s,%s'%xy(*p) for p in ring)+'Z' for polygon in json.loads(P('zvijezde/hr.json').read_text())['coordinates'] for ring in polygon)
cities=json.loads(P('zvijezde/coords.json').read_text())
names=['Zagreb','Osijek','Rijeka','Zadar','Split','Dubrovnik']
for line in P('zvijezde/cities.txt').read_text().splitlines():
 name=line.rsplit(' ',1)[0]
 if name not in names:names.append(name)
dots=''
for i,name in enumerate(names):
 x,y=xy(*cities[name])
 dots+=f'<button type="button" class="city" style="left:{x/6:.3f}%;top:{y/5.5:.3f}%" aria-pressed="false" data-name="{name}"></button><span class="quote">{name}<b></b></span>'
swap('<figure class="atlas"','</figure>',f'''<figure class="atlas" aria-label="Primjer cijena u Hrvatskoj">
<div class="land"><svg viewBox="0 0 600 550" aria-hidden="true"><defs><pattern id="grid" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.25" fill="#abf97588"/></pattern></defs><path d="{outline}" fill="url(#grid)" stroke="#bdfa81" stroke-width="1.5" stroke-linejoin="round"/></svg><svg class="leaders" aria-hidden="true"></svg>{dots}</div>
<div class="panel"><div class="product"></div><span class="mode"></span><p id="discovery">Klikom zadrži cijene više gradova.</p></div>
<figcaption>Izmišljene cijene</figcaption>''')
swap('const tags =','const goods','')
swap("const towns=",'function euro','')
swap('function showPrices()', 'function reveal()',P('atlas/map.js').read_text())
s=s.replace('</style>',P('atlas/style.css').read_text()+'</style>',1)
s=s.replace('Karta Hrvatske · Natural Earth','Natural Earth · DZS · <a href="https://www.geonames.org/">GeoNames</a>')
P('atlas/index.html').write_text(s)

import subprocess,sys
subprocess.run([sys.executable,'maketa/make.py','atlas'],check=True)
