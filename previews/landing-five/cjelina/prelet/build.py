from pathlib import Path as P
from bs4 import BeautifulSoup
import os,json,base64,sys
os.chdir(P(__file__).resolve().parents[1])
sys.path.insert(0,'zvijezde')
from outline import coast,cities,xy
def read(name):return P(name).read_text()
def encode(name):return base64.b64encode(P(name).read_bytes()).decode()
z=BeautifulSoup(read('zvijezde/index.html'),'html.parser')
atlas=BeautifulSoup(read('atlas/index.html'),'html.parser')
schedule=atlas.select_one('.agenda')
partners=z.select_one('#partneri .copy')
partners.small.decompose()
# The source portrait in Zvijezde contains an embedded FAQ fragment.
partners.select_one('#kontakt img')['src']=atlas.select_one('.person img')['src']
faq=''.join(map(str,z.select('#faq details')))
form=read('ping/form.js')
form=form.split(';(()=>{const header')[0]+';(()=>{function $(s)'+form.split('function $(s)')[1]
form=form[:form.index(" if($('.pass')")]+" document.querySelector('.screen').scrollTop=0"+form[form.index('\n}',form.index(" if($('.pass')")):]
shops=[xy(*p) for p in json.loads(read('prelet/stores.json'))]
anchors=''.join(f'<div data-tour="{s}"></div>' for s in 'home about theme schedule apply partners faq'.split())
css=read('prelet/style.css').replace('FONTDATA',encode(P.home()/'Desktop/Disscount/frontend/public/fonts/saira-stencil-semibold.woff2')).replace('FERDATA',encode('maketa/night.webp'))
html=f'''<!doctype html><html lang="hr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><meta http-equiv="Content-Security-Policy" content="form-action 'none';connect-src 'none'"><title>BuildMore · Prelet</title><style>{css}</style><body>
{anchors}
<main>
<canvas id="world"></canvas><canvas id="sky" aria-label="BuildMore"></canvas>
<div id="hero"><strong>Studentski AI hackathon</strong><span>15.01. do 17.01.2027. · FER, Zagreb</span></div>
<div id="pins"><b>C</b><b>B · B5</b><b>A · A-201 i A-202</b><b>D</b></div>
<section id="prices"><div class="topic">Tema</div><h1>Otvorene <br>cijene</h1><p>Trgovci svakodnevno objavljuju cjenike. Što možeš izgraditi s tim podacima?</p></section>
<a id="credit" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a><section id="ideas"><h2>Što bi ti <br>napravio?</h2>
<p>Uz AI agente u jednom vikendu pokušaj napraviti prototip koji ti danas zvuči preambiciozno.</p>
<ul><li>Nadogradi <a href="https://github.com/senko/cijene-api" target="_blank" rel="noopener">cijene-api</a>.</li><li>Spoji cijene s nutritivnim vrijednostima.</li><li>Napravi WhatsApp asistenta za kupnju.</li><li>Usporedi otvorene cijene u Hrvatskoj i Srbiji.</li><li>Predvidi promjenu cijene omiljene kave.</li><li>Pronađi najjeftiniju trgovinu koja još radi.</li></ul></section>
<section id="plan"><h2>Tri dana na FER-u</h2><p><a href="https://www.google.com/maps/search/?api=1&query=FER+Zagreb" target="_blank" rel="noopener">Zagreb</a> ili od kuće · 15.01. do 17.01.2027.</p>{schedule}</section>
<div id="room"><div class="wall"></div><div class="desk"></div>
<div class="laptop"><div class="lid"><div class="screen">
<nav><button>Prijava</button><button>Partneri</button><button>Pitanja</button></nav>
<article>{read('ping/form.html')}</article><article>{partners}</article><article><h2>Česta pitanja</h2>{faq}</article>
</div></div><div class="base"><div class="keys"></div></div></div></div>
</main>
<script>{read('prelet/scene.js')}</script><script>{form}</script>
<script>const [outline,cities,shops]={json.dumps([coast,cities,shops])};
{read('prelet/tour.js')}</script></body></html>'''
P('prelet/index.html').write_text(html.replace(' ↗',''))
