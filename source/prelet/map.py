# Rebuild from the JSONL produced by extract.py (BBBike Zagreb OSM PBF).
import json,sys,math,random,base64
from pathlib import Path
from PIL import Image,ImageDraw
from shapely.geometry import Polygon,box
from shapely.affinity import scale
from shapely import STRtree
random.seed(2701)
data=[json.loads(line) for line in open(sys.argv[1])]
im=Image.new('RGB',(4096,4096),'#a2ad8d')
draw=ImageDraw.Draw(im)
roads={'motorway':12,'primary':12,'secondary':10,'tertiary':9,'residential':7,'service':4,'pedestrian':6,'living_street':6,'trunk':12,'unclassified':6}
layers=[[] for _ in range(6)]
blocks=[]
sites=[(650,-1510,160,148),(190,-1713,48,36),(158,-1517,16,16),(466,-1468,59,96),(-93,-938,62,86),(575,-678,64,43),(587,-410,196,45),(1240,-997,51,51),(700,-1,88,77),(-598,-241,36,36),(-613,-86,70,62),(-683,291,54,76),(1411,-290,42,49),(2813,25,98,63),(366,-473,68,54),(-401,-629,110,115)]
reserved=STRtree([box(x-w/2,z-d/2,x+w/2,z+d/2) for x,z,w,d in sites])
for t,p in data:
 if len(p)<2:continue
 pts=[(round(x/2+2048),round(z/2+2048)) for x,z in p]
 land=t.get('landuse','')
 road=t.get('highway','').split('_link')[0]
 if 'building' in t and t['building']!='no' and len(p)>3:
  x,z=p[0]
  if max(abs(x),abs(z))<3050:
   poly=Polygon(p)
   if poly.area>70 and poly.is_valid:blocks.append((poly,t))
  continue
 if t.get('waterway')=='river' and t.get('name')=='Sava':
  for i,c,w in [(1,'#789960',175),(2,'#babe91',78),(3,'#409baa',62)]:layers[i].append((pts,c,w))
 elif t.get('natural')=='water':layers[1].append((pts,'#4596a1',0))
 elif land in ['forest','grass','meadow'] or t.get('leisure') in ['park','pitch','garden'] or t.get('natural')=='wood':layers[1].append((pts,'#58825b' if land=='forest' else '#759951',0))
 elif land in ['residential','industrial','commercial','retail']:layers[0].append((pts,'#c7bea9',0))
 elif road in roads and 'bridge' not in t and 'tunnel' not in t:
  w=roads[road]//2
  layers[4].append((pts,'#797f80',w))
 elif t.get('railway') in ('rail','tram'):layers[5].append((pts,'#474e53',1))
for layer in layers:
 for pts,c,w in layer:
  if w:draw.line(pts,c,w,joint='curve')
  elif len(pts)>2:draw.polygon(pts,c)
im.save('/tmp/bm-plan.webp',quality=93)
result=[]
occupied={}
def cells(shape):
 a,b,c,d=shape.bounds
 return [(x,z) for x in range(int(a//60),int(c//60)+1) for z in range(int(b//60),int(d//60)+1)]
for poly,t in sorted(blocks,key=lambda pair:-pair[0].area):
 x,z=poly.centroid.coords[0]
 if poly.area<max(90,math.hypot(x,z)*.14) or abs(x)<320 and abs(z)<330 or len(reserved.query(poly)):continue
 rect=poly.minimum_rotated_rectangle
 a,b,c,*_=rect.exterior.coords
 w,d=math.dist(a,b),math.dist(b,c)
 if min(w,d)<5 or max(w,d)>210:continue
 k=min(.97,math.sqrt(poly.area/(w*d)))
 for attempt in range(5):
  footprint=scale(rect,k,k)
  keys=cells(footprint)
  if not any(other.intersects(footprint) for key in keys for other in occupied.get(key,())):break
  k*=.89
 else:continue
 if min(w,d)*k<5:continue
 for key in keys:occupied.setdefault(key,[]).append(footprint)
 angle=-math.atan2(b[1]-a[1],b[0]-a[0])
 x,z=rect.centroid.coords[0]
 style=0 if z< -340 and abs(x)<1540 else 1 if poly.area<280 else 2
 try:h=float(t.get('height',float(t.get('building:levels','0'))*3.35))
 except:h=0
 h=h or random.uniform(*[(13,23),(6,11),(12,26)][style])
 result.append([round(x),round(z),round(w*k,1),round(d*k,1),round(h,1),round(angle,3),style])
print(len(blocks),len(result))
Path('plan.js').write_text('export const footprints='+json.dumps(result,separators=(',',':'))+'\nexport const surface="data:image/webp;base64,'+base64.b64encode(Path('/tmp/bm-plan.webp').read_bytes()).decode()+'"')

trees=[]
for n in range(26000):
 x,z=random.randrange(-2200,2200),random.randrange(-2200,2200)
 if abs(x)<345 and abs(z)<350:continue
 if im.getpixel((x//2+2048,z//2+2048)) not in [(117,153,81),(88,130,91)]:continue
 if occupied.get((x//60,z//60)):continue
 trees.append([x,z])
with open('plan.js','a') as f:f.write('\nexport const trees='+json.dumps(trees))
