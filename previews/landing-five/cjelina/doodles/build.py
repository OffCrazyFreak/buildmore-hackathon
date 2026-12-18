from pathlib import Path as P
from base64 import b64encode
import json,re,os
os.chdir(P(__file__).resolve().parents[1])
s=P('zvijezde/index.html').read_text()
def between(a,b):
 return s.split(a,1)[1].split(b,1)[0]
def font(path):
 return b64encode(P('/home/jj/Desktop/Disscount/frontend/'+path).read_bytes()).decode()
css=P('doodles/style.css').read_text().replace('BODYFONT',font('src/app/fonts/Huninn/huninn-latin-ext.woff2')).replace('DISPLAYFONT',font('public/fonts/saira-stencil-semibold.woff2'))
js=between('<script>','const MAX_PARTICLES')+';(()=>{const header='+between(';(()=>{const header=','let day=0').replace(' read()','')+P('doodles/play.js').read_text()+'})();'
body='<header>'+between('<header>','<script>')
body=body.replace('15. do 17.01.2027.','15.01. do 17.01.2027.').replace('<span>Besplatno','<span>Hibridno</span><span>Besplatno').replace('Iskoristi javne cijene.', 'Iskoristi javne cijene za transparentnije tržište.').replace('Probni obrazac ništa ne šalje.', 'Proba ništa ne šalje ni sprema.')
body=body.replace('title="Prijava">','title="Prijava">Prijava ').replace('class="hero">','class="hero" data-tour="home">').replace('BuildMore</h1>','Build<i>More</i></h1>')
from html.parser import HTMLParser
class Photo(HTMLParser):
 def handle_starttag(self,tag,attrs):
  if tag=="img" and dict(attrs).get("alt")=="Jakov Jakovac": self.src=dict(attrs)["src"]
photo=Photo()
photo.feed(P("iskre/index.html").read_text())
portrait=photo.src
body=re.sub(r'(<img [^>]+?src=").*?(">)',lambda m:m[1]+portrait+m[2],body,flags=re.S)
def xy(lon,lat):
 return round((float(lon)-13.2)*69,1),round((46.8-float(lat))*98,1)
outline=''.join('M'+' '.join('%s,%s'%xy(*p) for p in ring)+'Z' for polygon in json.loads(P('zvijezde/hr.json').read_text())['coordinates'] for ring in polygon)
cities=json.loads(P('zvijezde/coords.json').read_text())
dots=''
for line in P('zvijezde/cities.txt').read_text().splitlines():
 name=line.rsplit(' ',1)[0]
 x,y=xy(*cities[name])
 dots+=f'<circle cx="{x}" cy="{y}" r="{6 if name=="Zagreb" else 3}"><title>{name}</title></circle>'
atlas=between('</span></div><div class="atlas"','></div><div class="base">')
body=body.replace('<div class="atlas"'+atlas+'></div>','')
art=P('doodles/art.svg').read_text()
def drawing(key):
 return '<svg class="art" viewBox="0 0 480 380" aria-hidden="true"><use href="#'+key+'"/></svg>'
body=body.replace('<div class="title">',drawing('buddy')+'<div class="title">')
for key in ['hr','tag','clock','chat','ask','mail']:
 pic=f'<svg class="art geo" viewBox="0 0 460 460" {atlas}><path d="{outline}"/>{dots}</svg>' if key=='hr' else drawing(key)
 body=body.replace('<div class="space" aria-hidden="true"></div>','<div class="space">'+pic+'</div>',1)
for name,mode in [('jutro','day'),('ponoc','night')]:
 P(name+'/index.html').write_text(s.split('<style>')[0]+'<meta name="robots" content="noindex"><meta http-equiv="Content-Security-Policy" content="form-action \'none\'; connect-src \'none\'"><style>'+css+'</style></head><body class="'+mode+'">'+art+body+'<script>'+js+'</script></body></html>')
