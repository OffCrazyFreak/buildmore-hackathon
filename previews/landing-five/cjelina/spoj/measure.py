import json,sys,math,base64,io,struct
from pathlib import Path
from shapely import Polygon,box,STRtree
import subprocess
data=json.loads(subprocess.check_output(['node','spoj/survey.mjs']))
shapes=[]
for line in open(sys.argv[1]):
 t,p=json.loads(line)
 if 'building' in t and len(p)>3 and t.get('name'):
  q=Polygon(p)
  if q.is_valid:shapes.append((q,t))
metrics={}
areas=[]
for name,((x,X),(z,Z),(y,Y)) in data.items():
 area=box(x,z,X,Z)
 q,t=max(shapes,key=lambda pair:pair[0].intersection(area).area if pair[0].intersects(area) else 0)
 a,b,c,d=q.bounds
 print(name,*(round(i,1) for i in [X-x,Z-z,y,Y]), t.get('name')[:20],*[round(i,1) for i in [c-a,d-b,(c+a-X-x)/2,(d+b-Z-z)/2]],t.get('height'))
 # Preserve antenna heights, stairs, and the separate cathedral precinct.
 sx,sz=(c-a)/(X-x),(d-b)/(Z-z)
 if name=='cathedral':
  sx=sz=1
  dx,dz=(a+c)/2-650,(b+d)/2+1510
  areas.append(box(615,-1555,725,-1448))
 else:
  sx,sz=max(.94,min(sx,1.08)),max(.94,min(sz,1.08))
  dx,dz=(a+c-sx*(X+x))/2,(b+d-sz*(Z+z))/2
 areas.append(q.buffer(.5))
 metrics[name]=[round(v,5) for v in (sx,sz,dx,dz,y)]
areas.append(next(q for q,t in shapes if t["name"]=="Eurotower"))
raw=Path('tlocrt/data.js').read_text().split('"')[1]
stream=io.BytesIO(base64.b64decode(raw))
def read(n):return struct.unpack('<'+'h'*n,stream.read(n*2))
index=STRtree(areas)
skip=[]
i=0
while stream.tell()<len(stream.getbuffer()):
 h,b,n=read(3)
 paths=[[(x/10,z/10) for x,z in (read(2) for j in range(read(1)[0]))] for k in range(n)]
 p=Polygon(paths[0],paths[1:])
 if not p.is_valid:p=p.buffer(0)
 for j in index.query(p):
  if areas[j].intersection(p).area>min(areas[j].area,p.area)*.12:
   skip.append(i);break
 i+=1
print(len(skip),'replaced')
Path('spoj/fit.json').write_text(json.dumps(dict(metrics=metrics,skip=skip),indent=1))
