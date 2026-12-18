from pathlib import Path as P
import re,base64
def read(n):return P(n).read_text()
orig=read('../sparks.html')
html=read('../iskre.html').replace('PORTRAIT',re.search('data:image/png;base64,([^"]+)',orig)[0]).replace('RULES_PDF',re.search('data:application/pdf;base64,([^"]+)',orig)[1])
html=html.replace('Prijavi se <span>', 'Prijava <span>',1).replace('Prijavi se <span>', 'Pogledaj prijavu <span>').replace('>Partneri</a>', '>Za partnere</a>')
html=html.replace('Podrška FER-a','PARTNER').replace('Želiš se uključiti?', 'Javi se Jakovu').replace('Za mentorstvo, sudjelovanje u žiriju ili pitanja o prijavi javi se organizatoru.', 'Imaš ideju za suradnju ili pitanje o prijavi? Piši organizatoru hackathona.').replace('<p>Fakultet elektrotehnike', '''<p>Sjedni s ekipom za stol i pokaži kako u tvojoj tvrtki provjeravate kod koji napiše AI. Što biste pustili u produkciju, a što biste vratili na doradu?</p><p>Možemo dogovoriti radionicu, posjet laboratoriju, mentorstvo ili mjesto u žiriju.</p><a class="pitch" href="mailto:jjakovac01@gmail.com?subject=BuildMore%20suradnja">Predloži suradnju ↗</a><p class="credit">Fakultet elektrotehnike''')
html=html.replace('<div class="actions">','<div class="hook">HOOK</div><div class="actions">').replace('BuildMore Hackathon','BuildMore').replace('1 do 4 člana</div></div>', '1 do 4 člana</div><div><small>Sudjelovanje</small>Besplatno</div></div>')
html=html.replace('<div class="hero">','<div class="hero"><div class="scene" aria-hidden="true">SCENE</div>')
ticket='''<div class="pass"><div class="slug">FER / ZAGREB <span>2027</span></div><strong>BuildMore</strong><div class="burst">✳</div><div class="slug">15. do 17.01. <span>B5</span></div><div class="stub"><div class="barcode"></div>ULAZ &nbsp; 0,00 €</div></div>'''
data=[
('nova','Nova','Grotesk','Uz AI pretvori javne cjenike trgovina u prototip za jedan vikend.','Upoznaj timove dok grade'),
('ulaz','Ulaz','Anton','Jedan vikend, javne cijene i tvoja najluđa ideja. Koliko možeš izgraditi uz AI?','Pokaži kako radi tvoj tim'),
('val','Svila','Serif','Što sve stane u jedan vikend? Uz AI istraži cijene iz trgovina i izradi svoj prototip.','Podijeli iskustvo s ekipom'),
('radar','Radar','Plex','Pronađi uzorak u javnim cjenicima. Izradi prototip uz AI i pokaži što si otkrio.','Pogledaj kod s ekipom'),
('kosara','Košara','Anton','Može li kod promijeniti način na koji kupujemo? Isprobaj ideju uz AI i otvorene cijene.','Donesi problem iz prakse')]
for slug,label,font,hook,partner in data:
 face='' if font=='Plex' else '@font-face{font-family:'+font+';src:url(data:font/ttf;base64,'+base64.b64encode(P(font+'.font').read_bytes()).decode()+')}'
 body=html.replace('class="sparks"',f'class="sparks {slug}"').replace('SCENE',ticket if slug=='ulaz' else '<canvas id="visual"></canvas>').replace('HOOK',hook.replace('što si otkrio','što se krije u podacima')).replace('PARTNER',partner)
 if slug in ['ulaz','kosara']:body=body.replace('<h1 data-split>BuildMore', '<h1 aria-label="BuildMore"><span data-split>Build</span><span data-split>More</span>')
 if slug in ['radar','kosara']:
  start=body.index('<section id="izazov"')
  middle=body.index('<section id="tema"')
  end=body.index('<section id="raspored"')
  body=body[:start]+body[middle:end]+body[start:middle]+body[end:]
 body=body.replace('Otkrij izazov ↓','Otkrij temu ↓').replace('class="more" href="#izazov"','class="more" href="#tema"')
 if slug=='radar':body=body.replace('<div class="scene"','<div class="scene" data-axis="FER / 45.8° N"')
 styles=orig.split('<style>')[1].split('</style>')[0]+face+read('style.css')
 script=orig.split('<script>')[1].split('</script>')[0]+';\n'+read('visual.js')
 P(slug+'.html').write_text(body.replace('STYLE',styles).replace('SCRIPT',script))
names=[x[0] for x in data]+['../sparks']
labels=[x[1] for x in data]+['Iskre']
from pathlib import Path
exec('buttons='+read('../compare.py').split('buttons=',1)[1].replace('BuildMore.html','Iskre.html').replace('Šest prijedloga','Iskre').replace('3vw,15px','2.75vw,15px'))
