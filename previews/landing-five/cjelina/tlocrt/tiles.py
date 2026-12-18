"""Generate offline OpenFreeMap geometry for the Zagreb comparison."""
import base64, json, math, sys, struct, io
from pathlib import Path
from collections import defaultdict
from PIL import Image,ImageDraw,ImageFilter
import mapbox_vector_tile as mvt
from shapely import Polygon,box,union_all
from shapely.affinity import rotate

origin=(8918.868423111111,5841.816533231613)
side=40075016.686*math.cos(math.radians(45.80098))/16384
scale=side/4096
imagesize=6144
shadows=Image.new('L',(imagesize,imagesize),0)
shade=ImageDraw.Draw(shadows)
ways=defaultdict(list)
plots=[]
joins=defaultdict(list)
campus=rotate(box(-60,-92,60,92),4.265,origin=(0,0))
for path in sorted(Path(sys.argv[1]).glob('89??-58??')):
 tx,tz=map(int,path.name.split('-'))
 offx,offz=(tx-origin[0])*side,(tz-origin[1])*side
 bounds=box(offx,offz,offx+side,offz+side)
 def coords(ring):
  return [(offx+x*scale,offz+y*scale) for x,y in ring]
 data=mvt.decode(path.read_bytes(),default_options={'y_coord_down':True})
 for layer in ('landuse','landcover','water','transportation','building'):
  for f in data.get(layer,{}).get('features',[]):
   props=f['properties']
   kind=props.get('class')
   geo=f['geometry']
   typ=geo['type']
   for part in geo['coordinates'] if typ.startswith('Multi') else [geo['coordinates']]:
    if typ.endswith('LineString'):
     if layer=='transportation' and props.get('brunnel')!='tunnel':
      ways[kind].append(coords(part))
     continue
    if not typ.endswith('Polygon'):continue
    ring=coords(part[0])
    if layer!='building':
     color={'wood':'#709e89','grass':'#8eb79c','pitch':'#87b6a1','railway':'#9fafb7','industrial':'#a7b9bf','university':'#c3c6b3','school':'#c3c6b3','residential':'#becac8'}.get(kind)
     if layer=='water':color='#419abb'
     if color:ways[(layer,color)].append(ring)
     continue
    top=props['render_height']
    bottom=props.get('render_min_height',0)
    if top<=bottom:continue
    p=Polygon(ring,[coords(r) for r in part[1:]])
    if p.area<28 or not p.is_valid:continue
    if bounds.contains_properly(p):plots.append((top,bottom,p))
    elif p.intersects(bounds):joins[top,bottom].append(p.intersection(bounds))
for (h,b),pieces in joins.items():
 for p in getattr(union_all(pieces),'geoms',pieces):
  if p.geom_type=='Polygon':plots.append((h,b,p))
def streets(size,zoom):
 image=Image.new('RGB',(size,size),'#b2c2c2')
 draw=ImageDraw.Draw(image)
 def px(poly):return [(round(size/2+x*zoom),round(size/2+y*zoom)) for x,y in poly]
 for layer in ('landuse','landcover','water'):
  for k,items in ways.items():
   if isinstance(k,tuple) and k[0]==layer:
    for item in items:draw.polygon(px(item),k[1])
 roads={'path':2,'service':4,'rail':3,'minor':7,'tertiary':9,'secondary':12,'primary':14,'trunk':16,'motorway':17,'transit':2}
 for outline in [True,False]:
  for kind,width in roads.items():
   for road in ways[kind]:
    color='#8b9b9e' if outline else '#edf1e9'
    if kind in ('rail','transit'):color='#76868c'
    draw.line(px(road),color,(width+2*outline)*zoom,joint='curve')
 return image,px
image,px=streets(6144,1)
near,detail=streets(2048,4)
mask=Image.new('L',near.size,0)
ink=ImageDraw.Draw(mask)
buf=bytearray()
count=0
for h,b,p in plots:
 x,z=p.centroid.coords[0]
 if max(abs(x),abs(z))>3000 or p.area<max(30,math.hypot(x,z)*.042) or p.intersects(campus):continue
 p=p.simplify(.65)
 if p.is_empty or not p.is_valid:continue
 rings=[p.exterior,*p.interiors]
 buf.extend(struct.pack('<hhh',round(h*10),round(b*10),len(rings)))
 for r in rings:
  points=list(r.coords)[:-1]
  buf.extend(struct.pack('<h',len(points)))
  for u,v in points:buf.extend(struct.pack('<hh',round(u*10),round(v*10)))
 count+=1
 shadow=[(u+h*.45,v+h*.32) for u,v in p.exterior.coords]
 shade.polygon(px(shadow),115)
 if max(abs(x),abs(z))<400:ink.polygon(detail(shadow),115)
image.paste('#354961',mask=shadows.filter(ImageFilter.GaussianBlur(2)))
near.paste('#354961',mask=mask.filter(ImageFilter.GaussianBlur(5)))
inset=io.BytesIO()
near.save(inset,'WEBP',quality=92)
webp=io.BytesIO()
image.resize((4096,4096),Image.Resampling.LANCZOS).save(webp,'WEBP',quality=83)
def enc(data):return base64.b64encode(data).decode()
Path('tlocrt/data.js').write_text('export const blocks="'+enc(buf)+'"\nexport const texture="data:image/webp;base64,'+enc(webp.getvalue())+'"')
print(count,'buildings',len(buf),len(webp.getvalue()))

with open('tlocrt/data.js','a') as f:f.write('\nexport const detail="data:image/webp;base64,'+enc(inset.getvalue())+'"')
