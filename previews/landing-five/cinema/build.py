from pathlib import Path as P
exec(P('../restart/build.py').read_text().split('film=f')[0].replace('str(i)+".jpg"','"../restart/"+str(i)+".jpg"'))
js=js[:js.index('function makeLetter')]+js[js.index('const MAX_PARTICLES'):] if False else js
js=js[:js.index('const letters = createSpringLetters')] + '''const letters={letters:[{x:0,y:0}],measure(){Object.assign(this.letters[0],{hx:innerWidth/2,hy:innerHeight/2,w:innerWidth,h:innerHeight})}};''' + js[js.index('const field = createEmberField'):]
js=js.replace('letters.step(time, k);','').replace('i < 600;','i < 24;').replace('i < 60;','i < 12;')
js=js[:js.index('function createSpringLetters')]+js[js.index('const opening ='):]
js=js[:js.index('function makeLetter')]+js[js.index('const MAX_PARTICLES'):] if 'function createPool' in js and 'function randomItem' not in js[:js.index('const MAX_PARTICLES')] else js
names=['premijera','prototip','obzor']
labels=['Premijera','Prototip','Obzor']
header=f'''<header><a class="brand" href="#vrh"><svg viewBox="0 0 42 32" width="38" fill="currentColor"><path d="M0 29 13 3h8L8 29zm12 0L25 3h8L20 29zm12 0 9-18 9 18z"/></svg>BuildMore</a><nav>{link(0)}{link(1)}{link(2)}{link(3)}{link(4)}</nav><a href="#prijava">Prijava ↗</a><button aria-label="Izbornik" aria-expanded="false">☰</button></header>'''
actions='<div class="actions"><a href="#prijava" class="cta">Pogledaj prijavu ↗</a><a href="#tema">Otkrij temu ↓</a></div>'
meta=f'<div class="meta"><span>15. do 17.01.2027.</span>{loc}<span>1 do 4 člana</span><span>Besplatno</span></div>'
def sections(order):
 s=''
 for i in order:
  inner=answers[i]
  if i==2:inner='<h2>Raspored</h2><div class="days">'+''.join(days)+'</div>'
  if i==5:inner=inner.replace('Vidimo se na FER-u?', 'Vidimo se na FER-u?')
  s+=section(i,f'<div class="copy"><small>0{order.index(i)+1} &nbsp; / &nbsp; {titles[i]}</small>{inner}</div>')
 return s
laptop='''<div class="machine" aria-hidden="true"><div class="computer"><div class="lid"><div class="screen"><div class="toolbar">● ● ● &nbsp; &nbsp; buildmore / primjer prototipa</div><div class="app"><b>Moja košarica</b><div class="amount">24,80 €</div><svg viewBox="0 0 420 125"><defs><linearGradient id="wash" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#7bff64" stop-opacity=".6"/><stop offset="1" stop-color="#7bff64" stop-opacity="0"/></linearGradient></defs><path fill="url(#wash)" stroke="#82ff84" stroke-width="3" d="M0 87 30 55 65 64 105 27 140 54 157 38 210 66 242 44 260 48 295 20 326 39 358 14 390 20 416 7 V140 H0"/></svg><div class="ticks">PON UTO SRI ČET PET SUB NED</div></div><div class="code">✳ &nbsp; BuildMore<br><br>01 &nbsp; Učitaj javne cjenike<br>02 &nbsp; Pronađi iste proizvode<br>03 &nbsp; Usporedi košarice<br><br>✓ &nbsp; Prototip je spreman.</div></div></div><div class="keys">'''+''.join('<i></i>' for i in range(70))+'<div></div></div></div></div>'
for n in names:
 if n=='premijera':
  bg='<div class="frames">'+''.join(pic(i) for i in [5,0,7,1])+'</div>'
  hero=f'<div class="hero"><div class="title"><small>STUDENTSKI AI HACKATHON &nbsp; / &nbsp; ZAGREB</small><h1>BuildMore</h1>{slogan}<p>Što ti se čini preveliko za jedan vikend?</p>{actions}</div>{meta}</div>'
  content=sections([0,1,2,3,4,5])
 elif n=='prototip':
  bg=laptop
  hero=f'<div class="hero"><div class="title"><small>STUDENTSKI AI HACKATHON</small><h1>BuildMore</h1>{slogan}<p>U petak imaš ideju.<br>U nedjelju imaš <em>prototip.</em></p>{actions}{meta}</div></div>'
  content=sections([1,0,2,4,3,5])
 else:
  bg='<div class="sky"><div class="sun"></div><canvas id="hills"></canvas></div>'
  hero=f'<div class="hero"><div class="title"><small>STUDENTSKI AI HACKATHON</small><h1>BuildMore</h1>{slogan}</div><div class="base">{meta}{actions}</div></div>'
  content=sections([0,2,1,3,4,5])
 css=fonts+'@font-face{font-family:Display;src:url(data:font/ttf;base64,'+encode('../studio/'+('Anton' if n=='premijera' else 'Grotesk')+'.font')+')}'+read('../restart/base.css')+read('shared.css')+read(n+'.css')
 script=js+'\n;(()=>{'+read('scene.js')+(read('hills.js') if n=='obzor' else '')+'})();'
 page=source.split('<body')[0].replace('STYLE',css)+f'<body class="{n}">'+bg+'<div class="embers" aria-hidden="true"><canvas id="field"></canvas></div>'+header+'<main id="vrh" class="opening">'+hero+content+'<footer>'+slogan+'<a href="#vrh">Na vrh ↑</a></footer></main><script>'+script+'</script></body></html>'
 P(n+'.html').write_text(page)
from pathlib import Path
exec('buttons='+read('../compare.py').split('buttons=',1)[1].replace('BuildMore.html','BuildMore.html').replace('Šest prijedloga','Tri prijedloga'))
