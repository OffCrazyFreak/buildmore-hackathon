from pathlib import Path as P
import base64
def read(n):return P(n).read_text()
def asset(n):return base64.b64encode(P(n).read_bytes()).decode()
content=read('sections').replace('TICKETS',read('days.html')).replace('PORTRAIT',asset('../../../../assets/jakov-cv-250.png'))
css=read('design.css').replace('CROWD',asset('../../restart/5.jpg')).replace('PEOPLE',asset('../../restart/0.jpg'))
script=read('effects.js').replace('QUESTIONDATA',read('faq.json'))
P('index.html').write_text(read('template').replace('CONTENT',content).replace('CUSTOMCSS',css).replace('EFFECTS',script))
