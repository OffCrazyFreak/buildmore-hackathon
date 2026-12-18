from pathlib import Path as P
import base64,json
from io import BytesIO
from PIL import Image
names='karta razgovor plakat film iskre obzor nova'.split()
def encode(b):return base64.b64encode(b).decode()
def shot(n,w,part='home',size=780):
 im=Image.open(f'shots/{n}-{w}-{part}.jpg')
 im.thumbnail((size,1050))
 buf=BytesIO()
 im.save(buf,format='JPEG',quality=87)
 return 'data:image/jpeg;base64,'+encode(buf.getvalue())
if __name__=='__main__':
 data=[dict(name=n.capitalize(),desktop=shot(n,1440),mobile=shot(n,375),html=encode(P(n+'/index.html').read_bytes())) for n in names]
 doc=P('viewer.html').read_text().replace('SWITCHCSS',P('../izbor/switcher.css').read_text()).replace('SWITCHJS',P('../izbor/switcher.js').read_text()).replace('DATAPAGES',json.dumps(data))
 P('BuildMore.html').write_text(doc)
