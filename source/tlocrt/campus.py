import sys,json
from pathlib import Path
exec(Path('tlocrt/tiles.py').read_text().split('for (h,b),pieces')[0].replace('89??-58??','8918-5841'))
from shapely.affinity import affine_transform
import math
s,c=math.sin(.07444),math.cos(.07444)
def points(ring): return [[round(x,2),round(z,2)] for x,z in list(ring.coords)[:-1]]
parts=[]
for h,b,p in plots:
 if not p.intersects(campus):continue
 q=affine_transform(p,[s,c,-c,s,0,0]).simplify(.22)
 print(h, b, tuple(round(v,1) for v in q.bounds),len(q.interiors),len(q.exterior.coords))
 parts.append([h,b,[points(r) for r in [q.exterior,*q.interiors]]])
Path('tlocrt/footprints.json').write_text(json.dumps(parts))
# OSM parking areas in the same local metre grid as the building rings.
import osmium
areas=[]
for w in osmium.FileProcessor(sys.argv[2]).with_locations().with_filter(osmium.filter.EntityFilter(osmium.osm.WAY)):
 if w.tags.get('amenity')!='parking' or not w.nodes[0].location.valid():continue
 coords=[((n.lon-15.97123)*77700,(45.80098-n.lat)*111150) for n in w.nodes]
 if len(coords)<4:continue
 p=affine_transform(Polygon(coords),[s,c,-c,s,0,0])
 if p.intersects(box(-69,30,36,55)) or p.contains(box(26,-37,32,-32)):areas.append(points(p.exterior))
Path('tlocrt/parking.json').write_text(json.dumps(areas))
