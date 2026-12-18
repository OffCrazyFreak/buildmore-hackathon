import base64,json,re
from pathlib import Path
assets=Path('spoj/assets')
assets.mkdir(exist_ok=True)
region=json.loads(Path('spoj/region.json').read_text())
def imageFile(src,name):
 path=assets/(name+'.webp')
 path.write_bytes(base64.b64decode(src.split(',')[1]))
 return 'assets/'+path.name
for i,layer in enumerate(region['layers']):
 layer[3]=imageFile(layer[3],f'region-{i}')
texture=re.search(r'export const texture="([^"]+)"',Path('tlocrt/data.js').read_text())[1]
region['cityTexture']=imageFile(texture,'zagreb')
(assets/'region.json').write_text(json.dumps(region,separators=(',',':')))
sparks=Path('spoj/sparks.js').read_text()
physics=sparks[sparks.index('const MAX_PARTICLES'):sparks.index('// Letters spring back')]
(assets/'seed.js').write_text(physics+"""
const layers=[{offset:0},{offset:0},{offset:0}]
onmessage=({data})=>{
 const field=createEmberField({homes:data.homes,pointer:{down:false},colorCount:3})
 field.seed(data,true)
 postMessage(field.particles)
}
""")
