from pathlib import Path
import re,base64,subprocess
from urllib.request import urlopen
site=Path('../../site')
shared=site/'shared'
def embed(url):
    return 'data:font/ttf;base64,'+base64.b64encode(urlopen(url).read()).decode()
fonts='@font-face{font-family:Syne;font-weight:800;src:url('+embed('https://fonts.gstatic.com/s/syne/v24/8vIS7w4qzmVxsWxjBZRjr0FKM_24vj6k.ttf')+')}'
fonts+='@font-face{font-family:Plex;font-weight:500;src:url('+embed('https://fonts.gstatic.com/s/ibmplexmono/v23/-F6qfjptAgt5VM-kVkqdyU8n3twJ8lc.ttf')+')}'
css=fonts+'.word {'+(shared/'hero.css').read_text().split('.word {')[1].split(':focus-visible')[0]+Path('sparks.css').read_text()
def inline(path):
    return re.sub('^import .*$', '',path.read_text(),flags=re.M).replace('export function','function')
modules='\n'.join(inline(shared/(name+'.js')) for name in ['split-text','particles','flow-field','ember-field','spring-letters'])
modules=modules.replace('for (const l of letters) l.el.style.transform', 'const origin = opening.getBoundingClientRect();\n    for (const l of letters) l.el.style.transform').replace('r.top + r.height','r.top - origin.top + r.height').replace('r.left + r.width','r.left - origin.left + r.width')
main=inline(site/'main.js').split('createScene({')[0].replace('const pointer = createPointer();','')
modules=modules.replace('const dy = p.y - pointer.y;', 'const dy = p.y + layers[p.color].offset - pointer.y;')
main=main.replace('createSpringLetters({ pointer,', 'createSpringLetters({ pointer: letterPointer,')
script=Path('page.js').read_text().split('const theme=')[0]+modules+Path('sparks.js').read_text()+main

def data(path,mime):
    return "data:"+mime+";base64,"+base64.b64encode(Path(path).read_bytes()).decode()
base=Path('/home/jj/Desktop/Disscount/frontend')
styles=Path('page.css').read_text().replace('HUNINN',data(base/'src/app/fonts/Huninn/huninn-latin-ext.woff2','font/woff2')).replace('STENCIL',data(base/'public/fonts/saira-stencil-semibold.woff2','font/woff2'))
page=Path('iskre.html').read_text().replace('STYLE',styles+css).replace('SCRIPT',script).replace('PORTRAIT',data('../../assets/jakov-cv-250.png','image/png'))
page=page.replace('RULES_PDF',base64.b64encode(Path('BuildMore-pravilnik-nacrt.pdf').read_bytes()).decode())
Path('sparks.html').write_text(page)
