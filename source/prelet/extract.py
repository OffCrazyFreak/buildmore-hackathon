import osmium,json,sys
def xy(v):
 return (round((v.lon-15.97123)*77700,1),round((45.80098-v.lat)*111150,1))
with open(sys.argv[2],'w') as f:
 for w in osmium.FileProcessor(sys.argv[1]).with_locations().with_filter(osmium.filter.EntityFilter(osmium.osm.WAY)):
  t=dict(w.tags)
  if not any(k in t for k in ['highway','building','landuse','leisure','railway','natural','waterway','bridge']):continue
  if not w.nodes[0].location.valid():continue
  x,z=xy(w.nodes[0].location)
  if (abs(x)>4100 or abs(z)>4100) and t.get("waterway")!="river":continue
  f.write(json.dumps([t,[xy(n.location) for n in w.nodes]],ensure_ascii=False)+'\n')
