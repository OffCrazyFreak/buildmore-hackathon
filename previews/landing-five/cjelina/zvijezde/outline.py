from math import hypot
import json
def xy(lon,lat):
 return [round((float(lon)-16.4)*90,1),round((44.48-float(lat))*124,1)]
coast=[]
for poly in json.load(open('zvijezde/hr.json'))['coordinates']:
 ring=[xy(*p) for p in poly[0]]
 for p in ring:
  if not coast or hypot(p[0]-coast[-1][0],p[1]-coast[-1][1])>=2.85:coast.append(p)
coords=json.load(open('zvijezde/coords.json'))
cities=[xy(*coords[l.rsplit(' ',1)[0]]) for l in open('zvijezde/cities.txt')]
assert len(cities)==24
