"""Render cached OpenFreeMap tiles in the same Mercator space as the FER model."""
import base64,csv,io,json,math,os,sys
from pathlib import Path
from PIL import Image,ImageDraw
import mapbox_vector_tile as mvt

def point(lon,lat):
 return [round((lon-16.4)*90,3),round((math.asinh(math.tan(math.radians(44.48)))-math.asinh(math.tan(math.radians(lat))))*16200/math.pi,3)]
def encode(im,fmt):
 b=io.BytesIO()
 im.save(b,fmt,quality=91)
 return 'data:image/'+fmt+';base64,'+base64.b64encode(b.getvalue()).decode()
def mosaic(z):
 tiles=sorted(Path(sys.argv[1]).glob(f'{z}-*'))
 n=math.isqrt(len(tiles))
 assert n*n==len(tiles) and n>=4
 size=768
 canvas=Image.new('RGB',(size*n,size*n))
 x0,y0=[min(int(p.name.split('-')[j]) for p in tiles) for j in [1,2]]
 for path in tiles:
  _,x,y=map(int,path.name.split('-'))
  tile=Image.new('RGB',(size,size),'#203d40')
  draw=ImageDraw.Draw(tile)
  data=mvt.decode(path.read_bytes(),default_options={'y_coord_down':True})
  for name in ['park','landcover','landuse','waterway','water','transportation','boundary']:
   layer=data.get(name,{})
   for f in layer.get('features',[]):
    g=f['geometry']
    kind=f['properties'].get('class')
    for part in g['coordinates'] if g['type'].startswith('Multi') else [g['coordinates']]:
     def points(coords):return [(round(a*size/layer['extent']),round(b*size/layer['extent'])) for a,b in coords]
     if g['type'].endswith('Polygon'):
      col={'park':'#214546','water':'#092836','landcover':'#1c4440','landuse':'#304c4f'}.get(name)
      if not col:continue
      for i,ring in enumerate(part):draw.polygon(points(ring),col if not i else '#203d40')
     elif g['type'].endswith('LineString'):
      if name=='boundary' and f['properties'].get('admin_level')==2 and not f['properties'].get('maritime'):draw.line(points(part),'#598080',3)
      if name=='waterway':draw.line(points(part),'#16546a',2)
      if name=='transportation' and kind in ['motorway','primary','trunk','secondary','tertiary','minor']:
       big=kind in ['motorway','trunk']
       draw.line(points(part),'#536967' if big else '#385555',3 if big else 1)
  canvas.paste(tile,((x-x0)*size,(y-y0)*size))
 unit=32400/2**z
 x,y=point(0,0)
 return [x+(x0-2**(z-1))*unit,y+(y0-2**(z-1))*unit,unit*n,encode(canvas,'webp')]
# Store pins and logos come from outside this repository: STORE_DATA_DIR holds worker/src/stores/seed/store-pins.tsv and frontend/public/store-chains/<chain>.png.
root=Path(os.environ['STORE_DATA_DIR'])
logos={}
pins=[]
for row in csv.DictReader(open(root/'worker/src/stores/seed/store-pins.tsv'),delimiter='\t'):
 name=row['chain']
 if not row['lat'] or not row['lon']:continue
 lon,lat=float(row['lon']),float(row['lat'])
 if not (13.48<lon<19.45 and 42.39<lat<46.56):continue
 path=root/f'frontend/public/store-chains/{name}.png'
 if not path.exists():continue
 if name not in logos:
  im=Image.open(path).convert('RGBA')
  im.thumbnail((88,88))
  logos[name]=encode(im,'png')
 pins.append([*point(lon,lat),name])
rings=[[point(*v) for v in poly[0]] for poly in json.load(open('zvijezde/hr.json'))['coordinates']]
print(len(pins),len(logos),point(15.97123,45.80098),flush=True)
data=dict(rings=rings,pins=pins,logos=logos,fer=point(15.97123,45.80098),layers=[mosaic(z) for z in [7,9,11]])
import gzip
Path('spoj/region.json.gz').write_bytes(gzip.compress(json.dumps(data,separators=(',',':')).encode(),9,mtime=0))
