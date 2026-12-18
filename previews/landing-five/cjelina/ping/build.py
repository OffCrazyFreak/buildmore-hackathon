from pathlib import Path as P
from bs4 import BeautifulSoup
import re, json, os, subprocess, sys
os.chdir(P(__file__).resolve().parents[1])
def doc(s):return BeautifulSoup(s,'html.parser')
def read(n):return P('ping/'+n).read_text()
def section(key,content):
 return f'<section data-tour="{key}" id="{key}">{content}</section>'
r=json.loads(read('ref.json'))
ref=doc(r['sections'][0])
original=P('atlas/index.html').read_text()
atlas=doc(original)
stars=doc(P('zvijezde/index.html').read_text())
symbol='''<svg viewBox="0 0 74 54" fill="none" stroke="currentColor" stroke-width="5.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 6H8L4 46h10M59 6h10l-4 40h-9"/><path d="M22 24q4-8 9 0m11 0q4-8 9 0M30 33q6 8 13 0"/></svg>'''
links=''.join(f'<a href="#{key}">{text}</a>' for key,text in [('about','O vikendu'),('theme','Tema'),('schedule','Raspored'),('partners','Partneri'),('faq','Pitanja')])
header=f'<header><nav><a class="brand" href="#home">{symbol}BuildMore</a><div class="links">{links}</div><a class="join" href="#apply">Prijava</a><button aria-label="Izbornik" aria-expanded="false">☰</button></nav></header>'
maps=atlas.select_one('.when a')['href']
mapview=atlas.select_one('.atlas')
mapview.select_one('path')['stroke']='currentColor'
mapview.select_one('circle')['fill']='currentColor'
underline=ref.h1.svg
underline['class']='scribble'
mascot=symbol.replace('<svg ','<svg id="cart" ')
home=section('home',f'''<div class="intro">
<div class="type">{mascot}Studentski AI hackathon</div>
<h1>Build<span>More{underline}</span></h1>
<p class="loop" lang="en">Prompt · Review · Ship · Repeat</p>
<p class="pitch">Zamisli prototip za koji ti se jedan vikend čini prekratak. Uz AI agente i otvorene podatke pokušaj ga napraviti od petka do nedjelje.</p>
<div class="when"><time>15.01. do 17.01.2027.</time><a href="{maps}" target="_blank" rel="noopener">FER, Zagreb</a></div>
<div class="actions"><a class="join" href="#apply">Isprobaj prijavu</a><a href="#schedule">Pogledaj raspored</a></div></div>{mapview}''')
steps=doc(r['sections'][2])
items=[('Odaberi problem','Kreni od javnih cjenika trgovaca. Što iz njih želiš saznati?'),('Provjeri ideju','Usporedi rezultate s izvornim podacima. Pitaj inženjere iz tvrtki kako provjeravaju rad AI agenata.'),('Pokaži što radi','Do nedjelje predaj kod i video do dvije minute. Ako uđeš u finale, predstavi prototip uživo na FER-u.')]
rows=''.join(f'<article>{icon}<div><h3>{title}</h3><p>{text}</p></div></article>' for (title,text),icon in zip(items,steps.select('.bg-card svg')))
about=section('about',f'''<div class="ticket"><h2>Što možeš za jedan vikend?</h2><p>Na FER-u očekujemo oko 80 studenata. Radi na fakultetu ili od kuće.</p><div class="facts"><div><b>1 do 4</b>člana u timu</div><div><b>0 €</b>za sudjelovanje</div></div></div><div class="route">{rows}</div>''')
plot=atlas.select_one('.plot')
plot.select_one('.cartons span').string='i'
ideas=stars.select('.idea li')
rule=stars.select_one('.challenge a')['href']
theme=section('theme',f'''<div><h2>Otvorene cijene</h2><p>Trgovci prema pravilima Ministarstva gospodarstva objavljuju cjenike. Kako bi ti te podatke iskoristio za transparentnije tržište?</p><p>Za početak pogledaj što se dogodi kad se promijeni količina soka, a cijena pakiranja ostane ista.</p>
<a class="textlink" href="{rule}" target="_blank" rel="noopener">Pravilnik o cjenicima</a></div>{plot}
<div class="ideas"><h3>Ideje za prototip</h3><ul>{''.join(map(str,ideas))}</ul></div>''')
sys.path.insert(0,'maketa')
from fixed import still
model='FER_FIXED'
schedule=section('schedule','<div class="venue"><h2>Tri dana na FER-u</h2><p>Radi u Zagrebu ili od kuće. Finale je uživo u dvorani B5.</p>'+str(model)+'</div>'+str(atlas.select_one('.agenda')))
partner=stars.select_one('#partneri .copy')
person=partner.select_one('.person')
person.img['src']=atlas.select_one('.person img')['src']
person.a.string=person.a.get_text(strip=True).split(' ')[0]
partners=section('partners',f'''<div><h2>Za istim stolom</h2>{partner.p}{partner.select('p')[1]}<a class="join" href="{partner.a['href']}">Predloži suradnju</a></div><div class="sponsor">{person}{partner.select_one('.fer')}</div>''')
pdf=stars.select_one('#faq a[download]')
pdf.string='Pravilnik u PDF-u (nacrt)'
questions=stars.select('#faq details')
for q in questions:q['class']='faq-item';q['name']='questions'
faq=section('faq',f'<div><h2>Česta pitanja</h2>{pdf}</div><div>'+''.join(map(str,questions))+'</div>')
apply=section('apply','<div><h2>Vidimo se na FER-u?</h2><p>Prijave još nisu otvorene. Isprobaj obrazac bez životopisa i bez slanja podataka.</p><p>Dolaziš s ekipom? Svatko ispunjava svoju prijavu i upisuje isti naziv tima.</p></div><div id="proba">'+read('form.html')+'</div>')
body=header+'<main>'+home+about+theme+schedule+partners+faq+apply+'</main><footer>BuildMore · FER, Zagreb<br>Karta · Natural Earth · DZS · <a href="https://www.geonames.org/">GeoNames</a></footer><a href="#home" id="up">Na vrh</a>'
css=read('base.css')+P('atlas/style.css').read_text().split('#raspored')[0]+''.join(l for l in original.splitlines() if l.startswith(('.juice','.cartons')))+read('site.css')
css=css.replace('PATTERN',re.search(r'url\(data:image/png;[^)]+\)',css)[0])
js=read('form.js')+'\n;(()=>{const goods ='+original.split('const goods =')[1].split('function reveal()')[0]+'function juice()'+original.split('function juice()')[1].split("$('#shuffle')")[0]+'})();\n'+read('motion.js')
for key,mode in [('jutro','light'),('ponoc','dark')]:
 P(key+'/index.html').write_text(f'''<!doctype html><html lang="hr" class="{mode}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><meta http-equiv="Content-Security-Policy" content="form-action 'none';connect-src 'none'"><title>BuildMore | Studentski AI hackathon</title><style>{css}</style></head><body class="{r['root'][1]}">{body.replace('FER_FIXED',still(key))}<script>{js}</script></body></html>''')
