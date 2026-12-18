"""Match the local OSM tags to OpenFreeMap features, without changing their geometry."""
import sys,json,base64,io,random,struct,collections
from pathlib import Path
from shapely import Polygon,STRtree
from PIL import Image,ImageColor
random.seed(2701)
polys=[]
attrs=[]
for line in open(sys.argv[1]):
 t,p=json.loads(line)
 if 'building' in t and len(p)>3:
  q=Polygon(p)
  if q.is_valid and q.area>15:polys.append(q);attrs.append(t)
tree=STRtree(polys)
data=Path('tlocrt/data.js').read_text().split('"')
stream=io.BytesIO(base64.b64decode(data[1]))
def read(n):return struct.unpack('<'+'h'*n,stream.read(n*2))
def color(name):
 try:return ImageColor.getcolor(name,'RGB')
 except (ValueError,TypeError,AttributeError):return (0,0,0)
styles=bytearray()
stats=collections.Counter()
while stream.tell()<len(stream.getbuffer()):
 h,b,n=read(3)
 paths=[[(x/10,z/10) for x,z in (read(2) for i in range(read(1)[0]))] for j in range(n)]
 p=Polygon(paths[0],paths[1:]).buffer(0)
 hits=tree.query(p.representative_point(),predicate='within')
 t=attrs[min(hits,key=lambda i:abs(polys[i].area-p.area))] if len(hits) else {}
 mat=t.get('roof:material')
 kind=1 if mat in ['roof_tiles','tiles'] else 2 if t.get('roof:shape')=='flat' or mat in ['concrete','tar_paper','metal','gravel'] else 0
 if not kind and t.get('roof:shape') in ['gabled','hipped']:kind=1
 wall=color(t.get('building:colour'))
 roof=color(t.get('roof:colour'))
 stats['buildings']+=1
 stats['tagged roofs']+=bool(kind)
 stats['wall colour']+=any(wall)
 styles.extend([kind,*wall,*roof])
img=Image.open(io.BytesIO(base64.b64decode(data[3].split(',')[1]))).convert('RGB')
groves=[]
for i in range(125000):
 x,z=random.uniform(-2370,2370),random.uniform(-2370,2370)
 if abs(x)<62 and abs(z)<102:continue
 u,v=round(2048+x/1.5),round(2048+z/1.5)
 def green(a,b):
  r,g,b=img.getpixel((a,b))
  return g-r>27 and g-b>16 and b<176 and g<205
 if all(green(u+du,v+dv) for du,dv in [(0,0),(2,2),(-2,-2),(2,-2),(-2,2)]):
  groves.extend([round(x),round(z)])
print(stats,len(groves)//2)
Path('boje/places.js').write_text('export const styles="'+base64.b64encode(styles).decode()+'"\nexport const trees='+json.dumps(groves,separators=(',',':')))
