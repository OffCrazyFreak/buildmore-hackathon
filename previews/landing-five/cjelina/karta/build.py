from pathlib import Path as P
import base64, math, re, random
base=P('../../ideje/karta')
def read(n):return (base/n).read_text()
def asset(n):return base64.b64encode(P(n).read_bytes()).decode()
random.seed(14)
def contours():
 lines=''
 for k in range(37):
  coords=[]
  for i in range(121):
   a=math.pi*2*i/120
   r=(35+10*k)*(1+.09*math.cos(3*a+k*.04)+.08*math.sin(5*a+k*.09)+.035*math.cos(7*a-k*.15)+.025*math.sin(13*a))
   coords.append('%d %d'%(445+r*math.cos(a),420+r*.81*math.sin(a)))
  lines+=f'<path opacity="{.52 if k%5==0 else .22}" d="M'+' '.join(coords)+'Z"/>'
 return f'<svg viewBox="0 0 900 840" fill="none" stroke="#90d453" id="terrain">{lines}</svg>'
def campus():
 s='<svg viewBox="0 0 650 490" class="campus" aria-hidden="true"><use href="#terrain" width="650" height="490" opacity=".58"/>'
 def poly(points,fill,stroke='#07120d'):
  return '<polygon points="'+' '.join('%g,%g'%pt for pt in points)+f'" fill="{fill}" stroke="{stroke}"/>'
 def box(x,y,w,d,h,tones):
  x+=310
  y+=242
  a=x-w,y+w*.5
  b=x+d,y+d*.5
  c=x-w+d,y+(w+d)*.5
  def up(p):return p[0],p[1]-h
  pts=[(x,y),a,c,b]
  return poly([a,c,up(c),up(a)],tones[0])+poly([c,b,up(b),up(c)],tones[1])+poly([up(p) for p in pts],tones[2])
 block=['#263d2b','#426443','#547e41']
 bright=['#4f8026','#80b239','#c0fb57']
 s+=box(0,-153,275,302,18,block)
 s+=box(0,-156,275,302,3,['#65855e','#92a289','#31492f'])
 s+='<g transform="matrix(1 .5 -1 .5 310 83)" fill="none" stroke="#9aad86">'
 for j in [9,40,130,263]:
  s+=f'<path d="M0 {j}H302 M{j} 0v275" opacity=".56"/>'
 s+='<path d="M0 28H302M24 0v275M279 0v275M0 248H302" stroke-width="14" opacity=".5"/><path d="M0 28H302M24 0v275M279 0v275M0 248H302" stroke-dasharray="7 5" stroke="white"/></g>'
 for x,y,w,d,h in [(0,-112,110,37,48),(54,-84,38,154,30),(-80,-68,55,50,73),(-125,-39,40,78,43),(16,-33,45,87,68),(88,7,72,48,38),(46,39,44,82,28)]:
  active=x in (-125,16)
  s+=f'<g class="{"hall" if x==-125 else "lab" if x==16 else "other"}">'
  for floor in range(0,h,10):
   s+=box(x,y-floor,w,d,9,bright if active else block)
  s+=box(x,y-floor-10,w,d,3,bright if active else block)
  s+=box(x,y-floor-9,int(w/2),int(d/2),9,block)
  s+='</g>'
 for j in range(18):
  x=80+j*10
  y=255+j*5
  s+=f'<path d="M{x} {y}v14" stroke="#aaa"/><circle cx="{x}" cy="{y}" r="{random.randint(4,8)}" fill="#6ba73c" stroke="#213815"/>'
 s+='<path d="M90 361l51 26 99-50 86 43 171-86-52-26" fill="none" stroke="#ff9d67" stroke-width="4" stroke-dasharray="7 5"/><circle cx="90" cy="361" r="6" fill="#ff9d67"/>'
 for x,y,t,c in [(197,199,'B5','hall'),(353,171,'A-201 / 202','lab')]:
  s+=f'<g class="{c}"><path d="M{x} {y}v-90" stroke="white" stroke-width="2"/><circle cx="{x}" cy="{y}" r="6" fill="white" stroke="black"/><rect x="{x-17}" y="{y-124}" width="{len(t)*13+26}" height="41" rx="5" fill="#c0fb57"/><text x="{x-6}" y="{y-96}" style="font:22px var(--mono)">{t}</text></g>'
 return s+'</svg>'
def stamp(word):
 return f'<svg viewBox="0 0 160 160" class="seal" aria-hidden="true"><g fill="none" stroke="currentColor"><circle cx="80" cy="80" r="75" stroke-width="3"/><circle cx="80" cy="80" r="49"/><circle cx="80" cy="80" r="71" stroke-dasharray="1 3"/></g><text fill="currentColor" style="font:15px var(--mono);letter-spacing:1px"><textPath href="#stampText" textLength="359">{word}</textPath></text><use href="#brand" x="48" y="52" width="64" height="56"/></svg>'
days=read('days.html')
stops=re.findall('<dl>(.*?)</dl>',days)
s=read('sections')
s=P('about').read_text()+s[s.index('<section class="block" id="tema">'):]
s=s.replace('<div class="price">','<div class="price">').replace('<span>1,60 € / l</span>','<span id="unit">1,60 € / l</span>').replace('<p>Oba pakiranja koštaju 1,20 €. Kako bi tvoj alat otkrio da je litra poskupjela za 40 centi?</p>','<label class="volume">Promijeni količinu soka<input type="range" min="500" max="1000" step="50" value="750"></label><p>Oba pakiranja koštaju 1,20 €. <span id="delta"></span></p>')
s=s.replace('<div class="ideas">','<div class="ideas"><div class="miniMap"><svg viewBox="0 0 140 118" aria-hidden="true"><use href="#terrain" width="140" height="118"/></svg><i></i></div>')
s=s.replace('<div class="tickets">TICKETS</div>',P('route').read_text().replace('MODEL',campus()).replace('STOPS',''.join('<dl'+(' hidden' if i else '')+'>'+row+'</dl>' for i,row in enumerate(stops))))
s=s.replace('<div class="meeting"><span>FER sufinancira BuildMore i otvara svoje dvorane timovima.</span></div>','<div class="postcard"><div class="meeting"></div>'+stamp('BUILD MORE · ZAGREB · SIJEČANJ 2027 · ')+'<div class="note">FER sufinancira BuildMore i otvara svoje dvorane timovima.</div></div>')
s=s.replace('Pitaj <em>BuildMore.</em>', 'Pitaj <em>BuildMore.</em>').replace('<p>Još imaš pitanja? Pogledaj pravilnik.</p><button class="btn outline" data-open="pdf">Pravilnik · PDF (nacrt) ↗</button>','<p>Odaberi pitanje u razgovoru. Za sve ostalo javi se izravno Jakovu.</p>')
s=s.replace('<div class="person">','<div class="person">').replace('<div class="chat">','<div class="chat"><div class="signal" aria-hidden="true"></div>').replace('<div class="chips"></div></div></section>','<div class="chips"></div></div><div class="rules"><span>Pravilnik natjecanja · nacrt</span><button class="btn outline" data-open="pdf">Otvori PDF ↗</button></div></section>')
s=s.replace('<div class="receipt">','<div class="receipt">'+stamp('FER · ZAGREB · PROBNA PRIJAVA · 2027 · '))
s=s.replace('PORTRAIT',asset('../../../../assets/jakov-cv-250.png'))
for key,id in zip('about theme schedule partners faq apply'.split(),'izazov tema raspored partneri pitanja dolazak'.split()):
 s=s.replace(f'id="{id}"',f'data-tour="{key}" id="{id}"')
s=re.sub(r'(<section[^>]*>)',r'\1<svg class="topo" viewBox="0 0 900 840" aria-hidden="true"><use href="#terrain"/></svg>',s)
css=read('design.css').replace('CROWD',asset('../../restart/5.jpg')).replace('PEOPLE',asset('../../restart/0.jpg'))+P('style.css').read_text()
script=read('effects.js').replace('QUESTIONDATA',read('faq.json'))+P('plus.js').read_text()
t=read('template').replace('CONTENT',s).replace('CUSTOMCSS',css).replace('EFFECTS',script)
t=t.replace('<defs>','<defs>'+contours()+'<path id="stampText" d="M80 80 m-55 0a55 55 0 1 1 110 0a55 55 0 1 1 -110 0"/>')
t=t.replace('<footer>','<div class="hem"><div class="map"></div><a href="#vrh">Build<em>More</em> ↑</a></div><footer>')
t=t.replace('class="label">Probni obrazac','class="label">Zagreb · Probni obrazac').replace('<h2 id="prh">Prijava</h2>','<h2 id="prh">Tvoja <em>prijava.</em></h2><div class="progress"><b></b><span>1</span><span>2</span><span>3</span></div>')
t=t.replace('<div class="fields">','<div class="phase"><div class="fields">').replace('<label>Veličina tima','</div><div hidden class="phase"><label>Veličina tima').replace('<label>Što želiš isprobati?','</div><div hidden class="phase"><label>Što želiš isprobati?')
t=t.replace('<button class="btn" type="submit">Isprobaj prijavu ↗</button>','</div><div class="actions"><button type="button" class="back" hidden>← Natrag</button><button class="btn" type="submit">Dalje →</button></div>')
t=t.replace("form.onsubmit=event=>{event.preventDefault();statusLine.textContent='Proba je uspjela. Podaci nisu poslani.'};",'form.noValidate=true;form.onsubmit=advance;')
t=t.replace("form.reset();syncTeam();","form.reset();syncTeam();phase(0);")
P('index.html').write_text(t)
