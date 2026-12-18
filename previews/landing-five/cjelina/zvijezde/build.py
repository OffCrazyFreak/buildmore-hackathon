from pathlib import Path
import re
s=Path('obzor/index.html').read_text()
from outline import coast,cities,json
s=re.sub('<footer>.*?</footer>', '', s,flags=re.S).replace('.hero,section,footer','.hero,section')
s=s.replace('</main><script>',"""</main><button type="button" id="up" inert title="Na vrh" aria-label="Na vrh"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 11 6-6 6 6m-12 7 6-6 6 6"/></svg></button><script>""")
s=s.replace('<a href="#prijava">Prijava ↗</a>', '<a href="#prijava" aria-label="Prijava" title="Prijava"><svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 19 19 5M6 5h13v13"/></svg></a>')
s=s.replace('</style>',Path('zvijezde/layout.css').read_text()+'</style>')
s=re.sub('<p>Inače crtaš.*?</p>', '<p>Ponesi ideju koja ti se čini prevelika. Pitaj inženjere iz tvrtki kako koriste AI, isprobaj njihove savjete i u nedjelju pokaži što radi.</p>',s)
s=s.replace('Što ti se čini <i>preveliko</i> za jedan vikend?', 'Koliko možeš <i>za vikend?</i>')
s=s.replace('S čime krećeš?', 'Otkrij temu')
topics=['Nadogradnja cijene-api','WhatsApp AI asistent','Predviđanje cijena','Nutritivne vrijednosti','Radno vrijeme','Povijest cijena','Indeks cijena','Promjene barkodova','Često kupljeno zajedno','Usporedba košarica','Smanjenje pakiranja','Karta dostupnosti']
s=re.sub('<div class="idea">.*?</div>', '<div class="idea"><small>Prijedlozi tema</small><ul>'+''.join('<li>'+t+'</li>' for t in topics)+'</ul></div>',s,flags=re.S)
s=s[:s.index('const ideas=')]+s[s.index('const stages='):]
s=s.replace('Pogledaj prijavu','Pogledaj prijavu').replace('Tri dana <i>na FER-u</i>','Tri dana <i>na FER-u</i>')
s=s[:s.index('const count=1850')]+Path('zvijezde/sky.js').read_text().replace('COAST',json.dumps(coast)).replace('CITIES',json.dumps(cities))+s[s.index("all('.times button').forEach((button,j)"):]
s=s[:s.index('const el=document.querySelector(\'#hills')] + '''
new ResizeObserver(measure).observe($('main'))
document.fonts.ready.then(prepare)
addEventListener('scroll',read,{passive:true})
addEventListener('resize',measure)
measure()})();</script></body></html>'''
s=s.replace('smallScreen=innerWidth<=900','smallScreen=innerWidth<=900;w=stars.width=innerWidth;h=stars.height=innerHeight')
s=s.replace('if(now-lastSpark>40&&!frameId&&alpha)','if(now-lastSpark>40&&!frameId)')
s=s.replace('<div class="base">','<div class="atlas" role="img" aria-label="Hrvatska i 24 naselja s više od 15.000 stanovnika prema Popisu 2021., DZS"></div><div class="base">')
s=s.replace('</section>\n</main>', '</section>\n</main>')
s=s.replace('</main>', '<aside class="credits">Karta: <a href="https://podaci.dzs.hr/media/rqybclnx/popis_2021-stanovnistvo_po_naseljima.xlsx">DZS, Popis 2021.</a> · Natural Earth · <a href="https://www.geonames.org/">GeoNames</a> (CC BY 4.0)</aside></main>')
import sys
sys.path.insert(0,'maketa')
from fixed import still
atlas=Path('atlas/index.html').read_text()
from bs4 import BeautifulSoup
agenda=BeautifulSoup(atlas,'html.parser').select_one('#raspored .agenda')
schedule=f"""<section id="raspored" data-tour="schedule">
<div class="venue"><h2>Tri dana <i>na FER-u</i></h2>
<p>Radi u Zagrebu ili od kuće. Finale je uživo u dvorani B5.</p>
{still('ponoc')}</div>{agenda}</section>"""
s=s[:s.index('<section id="raspored"')]+schedule+s[s.index('<section id="partneri"'):]
s=s[:s.index("all('.times button').forEach")]+s[s.index("let lastSpark=0"):]
source=BeautifulSoup(atlas,'html.parser').select_one('.atlas')
names=[line.rsplit(' ',1)[0] for line in Path('zvijezde/cities.txt').read_text().splitlines()]
coords=dict(zip(names,cities))
land=source.select_one('.land')
land.select_one('svg:not(.leaders)').decompose()
for pin in land.select('.city'):
 x,y=coords[pin['data-name']]
 pin['style']=f'left:{50+x/6:.4f}%;top:{50+y/5.4:.4f}%'
layer=f"""<div class="city-prices" role="group" aria-label="Primjer cijena u Hrvatskoj">{land}
<div class="legend"><div class="product"></div><span class="mode"></span><br>Izmišljene cijene</div>
<span class="hint">Klikom zadrži cijene više gradova.</span></div>"""
s=s.replace('</main>', '</main>'+layer)
s=s.replace('</style>',Path('zvijezde/prices.css').read_text()+'</style>',1)
prices=atlas[atlas.index('const goods ='):atlas.index('function reveal()')]
prices=prices.replace("const atlas=$('.atlas'),pane=$('.pane')","const atlas=$('.hero')").replace('max-width: 760px','max-width: 900px')
s=s.replace('</body>','<script>;(()=>{'+prices+'})();</script></body>')
Path('zvijezde/index.html').write_text(s)
