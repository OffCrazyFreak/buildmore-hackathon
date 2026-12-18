from pathlib import Path as P
import re,base64
def read(n):return P(n).read_text()
def encode(n):return base64.b64encode(P(n).read_bytes()).decode()
original=read('../sparks.html')
source=read('../iskre.html').replace('PORTRAIT',re.search('data:image/png;base64,([^"]+)',original)[0]).replace('RULES_PDF',re.search('data:application/pdf;base64,([^"]+)',original)[1])
js=original.split('<script>')[1].split('</script>')[0]
js=js[:js.index('const menu')]+js[js.index('function updateTeam'):]
js=js.replace('const origin = opening.getBoundingClientRect()', 'const origin = opening.getBoundingClientRect()')
fonts=original.split('<style>')[1].split('* {')[0]
def part(a,b):return source.split(a,1)[1].split(b,1)[0]
loc='<a class="map"'+part('<a class="map"','</a>')+'</a>'
about=part('<section id="izazov"><div class="wrap">','</div></section>').replace('<div class="eyebrow">Što je BuildMore?</div>','')
theme=part('<section id="tema" aria-labelledby="naslov-teme"><div class="wrap">','</div></section>')
days=re.findall('<article>.*?</article>',source)
partners=part('<section id="partneri"><div class="wrap">','</div></section>').replace('Podrška FER-a','Upoznaj timove dok grade').replace('<p>Fakultet','<p>Kako u tvojoj tvrtki izgleda pregled koda koji je napisao AI? Sjedni za stol s ekipom i pokaži im na primjeru.</p><p>Možemo dogovoriti radionicu, posjet laboratoriju, mentorstvo ili sudjelovanje u žiriju.</p><a class="cta" href="mailto:jjakovac01@gmail.com?subject=BuildMore%20suradnja">Predloži suradnju ↗</a><p>Fakultet').replace('Želiš se uključiti?','Kontakt')
faq=part('<section id="faq"><div class="wrap">','</div></section>')
apply=part('<section id="prijava"><div class="wrap">','</div></section>')
ids=['izazov','tema','raspored','partneri','faq','prijava']
titles=['O hackathonu','Tema','Raspored','Partneri','Pitanja','Prijava']
answers=[about,theme,'<h2>Raspored</h2>'+''.join(days),partners,faq,apply]
def link(i,title=None):return f'<a href="#{ids[i]}">{title or titles[i]}</a>'
def section(i,inner,cl=''):return f'<section class="{cl}" id="{ids[i]}">{inner}</section>'
def pic(i):return f'<img alt="" src="data:image/jpeg;base64,{encode(str(i)+".jpg")}">'
slogan='<span lang="en">Prompt · Review · Ship · Repeat</span>'
facts=f'15. do 17.01.2027. &nbsp; / &nbsp; {loc}'
cost='1 do 4 člana · Besplatno'
names=['film','desk','list','ruta','poruke']
labels=['Film','Stol','List','Ruta','Poruke']
def save(n,html,face='Grotesk'):
 css=fonts+'@font-face{font-family:Display;src:url(data:font/ttf;base64,'+encode('../studio/'+face+'.font')+')}'+read('base.css')+read(n+'.css')
 script=js+'\n;(()=>{'+(read(n+'.js') if P(n+'.js').exists() else '')+'})();'
 page=source.split('<body')[0].replace('STYLE',css)+f'<body class="{n}"><div class="embers" aria-hidden="true"><canvas id="field"></canvas></div><main id="vrh" class="opening">'+html+'</main><script>'+script+'</script></body></html>'
 P(n+'.html').write_text(page)
film=f'''<header><a href="#vrh">◢ BM / 27</a><nav>{link(2)}{link(3)}{link(4)}</nav>{link(5,'Pogledaj prijavu ↗')}</header>
<div class="movie"><div class="shot">{pic(5)}</div><div class="poster"><small>● &nbsp; STUDENTSKI AI HACKATHON</small><h1 data-split>BuildMore</h1>{slogan}<p>Odaberi problem iz trgovine. Uz AI i javne cjenike izradi prototip prije nedjelje u podne.</p><a class="cta" href="#tema">Otkrij zadatak ↓</a></div>
<div class="credits"><b>{facts}</b><span>{cost}</span><span>Uživo i online</span></div></div>'''
for j,i in enumerate([0,1,2,3,4,5]):
 inner=answers[i]
 if i==2:inner='<h2>Tri dana na FER-u</h2><div class="reel">'+''.join('<div>'+pic(k)+d+'</div>' for k,d in zip([0,7,1],days))+'</div>'
 film+=section(i,f'<aside>0{j+1} / 06 &nbsp; {titles[i]}</aside><div>{inner}</div>')
save('film',film,'Anton')
icons=['▤','✳','▦','◩','?','✎']
desk=f'''<header><b>✳ BuildMore</b><a href="#vrh">Radna površina</a><time></time></header><nav>'''+''.join(f'<a href="#{k}"><i>{ico}</i>{t}</a>' for k,ico,t in zip(ids,icons,titles))+'''</nav><div class="desktop"><div class="home"><div class="bar">dobrodošlica.txt <span>▣</span></div><div class="welcome"><small>STUDENTSKI AI HACKATHON</small><h1 data-split>BuildMore</h1>'''+slogan+f'''<p>Što možeš izgraditi uz AI u jednom vikendu? Otvori zadatak i istraži javne cijene u trgovinama.</p><a class="cta" href="#tema">Otvori zadatak →</a> {link(5,'Pregled prijave')}</div></div><aside><div class="bar">kalendar &nbsp; / &nbsp; 2027.</div><strong>15. 16. 17.</strong>SIJEČANJ<br>{loc}<hr>{cost}</aside></div>'''
for i in range(6):
 desk+=section(i,f'<div class="bar">{titles[i]} <a href="#vrh" aria-label="Zatvori">×</a></div><div class="content">'+answers[i]+f'<hr>{link((i+1)%6)} →</div>')
save('desk',desk)
paper=f'''<div class="sheet"><header><b>STUDENTSKO IZDANJE</b><span>{loc}</span><b>SIJEČANJ 2027.</b></header><h1 data-split>BuildMore</h1><nav>{slogan}{link(2)}{link(3)}{link(4)}{link(5,'Prijava ↗')}</nav><div class="headline"><div><small>STUDENTSKI AI HACKATHON</small><h2>Koliko vrijedi jedna košarica?</h2><p>Trgovine objavljuju cijene. Ti biraš pitanje na koje ćeš odgovoriti uz pomoć AI agenata.</p>{link(1,'Pročitaj zadatak ↓')}</div><figure>{pic(0)}<figcaption>Od ideje u petak do prototipa u nedjelju.</figcaption></figure><aside><h3>15. do 17. siječnja</h3><hr>FER, Zagreb<hr>Oko 80 studenata<hr>Tim od 1 do 4 člana<hr>Besplatno<hr>{link(5,'Pregled prijave ↗')}</aside></div>'''
for i in [1,0,2,4,3,5]:
 paper+=section(i,f'<small>BUILD MORE &nbsp; / &nbsp; {titles[i].upper()}</small>'+answers[i])
save('list',paper+'</div>','Serif')
stops=['Polazak','Izazov','Program','Suradnja','Pitanja','Prijava']
path='M 48 52 H 240 Q 300 52 300 112 V 140 Q 300 196 356 196 H 460 Q 515 196 515 250 V 295 Q 515 355 455 355 H 245 Q 180 355 180 420 V 475'
route=f'''<aside><div class="sign">B5</div> FER &nbsp; / &nbsp; ZAGREB <h1 data-split>BuildMore</h1>{slogan}<svg viewBox="0 0 640 520" aria-label="Postaje hackathona"><path d="{path}" fill="none" stroke="#90ff5d" stroke-width="23" stroke-linecap="round"/><path class="train" d="{path}" fill="none" stroke="#103d13" stroke-dasharray="14 1200" stroke-width="12" stroke-linecap="round"/>'''
for i,(x,y) in enumerate([(48,52),(300,141),(515,246),(344,355),(180,418),(180,475)]):
 route+=f'<a href="#{ids[i]}"><circle cx="{x}" cy="{y}" r="16"/><text x="{x+28}" y="{y+8}">{stops[i]}</text></a>'
route+='</svg></aside><div class="stops">'
for i in range(6):
 inner=answers[i]
 if i==0:inner=f'<small>STUDENTSKI AI HACKATHON</small><h2>Od cjenika do prototipa.</h2><p>Tri dana da uz AI izgradiš nešto što će ljudima olakšati kupnju.</p><div class="when">{facts}<br>{cost}</div><a class="cta" href="#prijava">Pregled prijave ↗</a><div class="story">'+about+'</div>'
 route+=section(i,f'<b>0{i+1} &nbsp; {stops[i]}</b>'+inner)
save('ruta',route+'</div>')
questions=['Što je BuildMore?','Koji je zadatak?','Kako izgleda vikend?','Kako se uključiti kao partner?','Imam još pitanja','Kako se prijaviti?']
chat=f'''<header><i>✳</i><div><h1 data-split>BuildMore</h1><small>Studentski AI hackathon</small></div>{link(5,'Prijava ↗')}</header><div class="chat"><center>{slogan}</center><div class="bubble">Bok! Što ti se čini preveliko za jedan vikend?</div><div class="bubble">Na BuildMoreu će oko 80 studenata uz AI pretvarati otvorene cijene iz trgovina u prototip. Što bi ti napravio s tim podacima?</div>
<div class="invite"><div><small>SIJEČANJ 2027.</small><strong>15. do 17.</strong>{loc}<br>{cost}</div><div class="face"><i></i></div></div><p>Odaberi pitanje</p><nav>'''.replace('Što bi ti napravio s tim podacima?', 'Kako bi ti iskoristio te podatke?').replace('Kako bi ti iskoristio te podatke?', 'Imaš ideju?')+''.join(link(i,q) for i,q in enumerate(questions))+'</nav></div>'
for i in range(6):
 chat+=section(i,f'<div class="mine">{questions[i]}</div><div class="answer">{answers[i]}</div><a class="back" href="#vrh">↑ Drugo pitanje</a>')
save('poruke',chat)
from pathlib import Path
exec('buttons='+read('../compare.py').split('buttons=',1)[1].replace('BuildMore.html','BuildMore-Reset.html').replace('Šest prijedloga','Pet novih smjerova'))
