from pathlib import Path
from base64 import b64encode
def data(path,mime):
    return "data:"+mime+";base64,"+b64encode(Path(path).read_bytes()).decode()
fonts="/home/jj/Desktop/Disscount/frontend/"
css=Path('page.css').read_text().replace('HUNINN',data(fonts+'src/app/fonts/Huninn/huninn-latin-ext.woff2','font/woff2')).replace('STENCIL',data(fonts+'public/fonts/saira-stencil-semibold.woff2','font/woff2'))
template=Path('page.html').read_text().replace('STYLE',css).replace('SCRIPT',Path('page.js').read_text()).replace('PORTRAIT',data('../../assets/jakov-cv-250.png','image/png'))
receipt="""<div class="receipt"><big>BuildMore</big>FER · ZAGREB<br>15.01. do 17.01.2027.<hr><div>Otvaranje <span>15:00</span></div><div>Predaja u nedjelju <span>12:00</span></div><div>Finale <span>16:00</span></div><hr><div>Članovi tima <span>1 do 4</span></div><div>Prototip <span>1 kom</span></div><hr><div class="bars"></div>1 5 0 1 2 0 2 7</div>"""
variants=[
('cube','Build<strong>More</strong>','Što možeš izgraditi uz AI u jednom vikendu? Na FER-u te čeka izazov iz svijeta maloprodaje.'),
('poster','Build<br>More','Od petka do nedjelje pretvori podatke o cijenama u alat za lakšu kupnju.'),
('terrain','BuildMore','Istraži cijene u hrvatskim trgovinama i uz AI izradi prototip za pametniju kupnju.'),
('wave','Od ideje do<br><strong>prototipa.</strong>','Provedi vikend na BuildMoreu. Uz AI izgradi alat koji ti nedostaje u trgovini.'),
('paper','Što piše<br>između<br><strong>redaka?</strong>','Na BuildMoreu istraži što cijene otkrivaju o našoj kupnji. Izradi prototip i pokaži ga žiriju.')]
for name,title,description in variants:
    page=template.replace('THEME',name).replace('HEADLINE',title).replace('BLURB',description).replace('ART',receipt if name=='paper' else '<canvas></canvas>')
    Path(name+'.html').write_text(page)
