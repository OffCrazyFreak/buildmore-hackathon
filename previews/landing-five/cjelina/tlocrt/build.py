"""Build the alternate map without overwriting the original Prelet."""
import os,subprocess
from pathlib import Path
os.chdir(Path(__file__).resolve().parents[1])
def change(text,old,new):
 assert text.count(old)==1,old
 return text.replace(old,new)
entry=Path('prelet/main.js').read_text()
entry=entry.replace("from './","from '../prelet/")
entry=change(entry,"import {neighbourhood} from '../prelet/neighbourhood'","")
entry=change(entry,"import {zagreb,terrain} from '../prelet/city'","import {terrain} from './city'")
entry=change(entry,"terrain(T,group);zagreb(tools)","terrain(T,group)")
entry="import {campus as mappedFER} from './fer'\n"+entry
entry=change(entry,'entrance(tools);lights(T,group);neighbourhood(tools);grounds(tools);buildings(tools)','mappedFER(group,tools)')
entry=change(entry,'-22.3*(1-align)','-17.7*(1-align)')
entry=change(entry,'target.lerp(focus,1-approach)','target.x+=12*close*align;target.lerp(focus,1-approach)')
entry=change(entry,'34*(1-align)','28.45*(1-align)')
entry=change(entry,'[[-72,48,1],[-25,12,12],[17,17,-5],[59,18,16]]','[[-58,52,1],[-14,10,9],[34,17,-6],[78,18,24]]')
entry=change(entry,'Math.max(290,632/aspect)','Math.max(305,672/aspect)')
modules=Path.home()/'Desktop/Kormilo/node_modules'
esbuild=modules/'.pnpm/esbuild@0.28.2/node_modules/esbuild/bin/esbuild'
subprocess.run([esbuild,'--bundle','--minify','--outfile=scene.js'],cwd='tlocrt',input=entry,text=True,env={**os.environ,'NODE_PATH':str(modules)},check=True)
template=Path('prelet/build.py').read_text()
for old,new in [('prelet/scene.js','tlocrt/scene.js'),('prelet/index.html','tlocrt/index.html'),('BuildMore · Prelet','BuildMore · Tlocrt'),('© OpenStreetMap contributors','OpenFreeMap · OpenMapTiles · © OpenStreetMap contributors')]:
 template=change(template,old,new)
exec(compile(template,'prelet/build.py','exec'))

# A second material pass reuses the camera, FER and map geometry.
Path('boje').mkdir(exist_ok=True)
painted=change(entry,'terrain(T,group)','terrain(T,group,true)')
painted=change(painted,'mappedFER(group,tools)',"mappedFER(group,tools,'painted')")
subprocess.run([esbuild,'--bundle','--minify','--outfile=../boje/scene.js'],cwd='tlocrt',input=painted,text=True,env={**os.environ,'NODE_PATH':str(modules)},check=True)
alternate=template.replace('tlocrt/scene.js','boje/scene.js').replace('tlocrt/index.html','boje/index.html').replace('BuildMore · Tlocrt','BuildMore · Boje')
exec(compile(alternate,'prelet/build.py','exec'))

# Same projection for the surveyed landmarks, campus and OpenFreeMap layers.
hybridImports="import {hybridFER} from '../spoj/fer'\nimport {addModels} from '../spoj/city'\n"
subprocess.run([esbuild,'../spoj/main.js','--bundle','--minify','--outfile=../spoj/scene.js'],cwd='tlocrt',env={**os.environ,'NODE_PATH':str(modules)},check=True)
combined=alternate.replace('boje/scene.js','spoj/scene.js').replace('boje/index.html','spoj/index.html').replace('BuildMore · Boje','BuildMore · Spoj')
combined=combined.replace('prelet/tour.js','spoj/tour.js').replace('<section id="plan">','<div id="shade"></div><section id="plan">').replace('</style>',"{read('spoj/plan.css')}</style>")
combined=change(combined,'<div class="wall"></div><div class="desk"></div>','')
combined=change(combined,'<div class="laptop"><div class="lid">','<div id="videoWall">')
combined=change(combined,'<div class="base"><div class="keys"></div></div></div></div>','</div>')
combined=change(combined,"{read('spoj/plan.css')}","{read('spoj/plan.css')}{read('spoj/hall.css')}")
combined=change(combined,"{read('spoj/hall.css')}","{read('spoj/hall.css')}{read('spoj/region.css')}")
combined=change(combined,"const [outline,cities,shops]={json.dumps([coast,cities,shops])};","const region={read('spoj/region.json')};{read('spoj/region.js')}")
combined=change(combined,'<canvas id="world">','<canvas id="field" aria-hidden="true"></canvas><canvas id="world">')
combined=combined[:combined.index('<div id="hero">')]+"{read('spoj/hero.html')}\n"+combined[combined.index('<div id="pins">'):]
combined=change(combined,"{read('spoj/region.css')}","{read('spoj/region.css')}{read('spoj/hero.css')}")
combined=change(combined,"{read('spoj/tour.js')}","{read('spoj/sparks.js')}{read('spoj/orbit.js')}{read('spoj/tour.js')}")
combined=change(combined,'<section id="ideas">','<div id="shade"></div><section id="ideas">')
combined=change(combined,'<div id="shade"></div><section id="plan">','<section id="plan">')
combined=change(combined,"connect-src 'none'","connect-src http://127.0.0.1:8743/spoj/orbit-1344.webm http://127.0.0.1:8743/spoj/orbit-576.webm")
combined=change(combined,"<script>{read('spoj/scene.js')}</script>","")
combined=change(combined,"{read('spoj/region.json')}","{read('spoj/assets/region.json')}")
combined=change(combined,"{read('spoj/orbit.js')}","{read('spoj/orbit.js')}{read('spoj/renderer.js')}{read('spoj/tap.js')}")
wallBrand=Path('spoj/hero.html').read_text().split('<button')[0].replace('id="hero" class="opening"', 'id="wallBrand"').replace('h1>', 'h2>').replace('h1 data', 'h2 data')+'</div>'
wallForm=Path('ping/form.html').read_text().replace('<strong>BuildMore</strong>','')
note=wallForm[wallForm.index('<p class="note">'):wallForm.index('</p>')+4]
wallForm=wallForm.replace(note,'').replace('<h3>Tvoj studij</h3>','<h3>Tvoj studij</h3>'+note)
combined=change(combined,"{read('ping/form.html')}","{wallForm}")
combined=change(combined,'<div id="videoWall">','<div id="videoWall"><canvas id="wallField" aria-hidden="true"></canvas>{wallBrand}')
combined=change(combined,"{read('spoj/hero.css')}","{read('spoj/hero.css')}{read('spoj/wall.css')}")
combined=change(combined,"<main>","<main>{read('spoj/header.html')}")
combined=change(combined,"{read('spoj/wall.css')}","{read('spoj/wall.css')}{read('spoj/header.css')}{read('spoj/glass.css')}")
combined=change(combined,"{read('spoj/tap.js')}","{read('spoj/tap.js')}{read('spoj/header.js')}")
combined=combined[:combined.index('<a id="credit"')]+"{read('spoj/credit.html')}"+combined[combined.index('</a>',combined.index('<a id="credit"'))+4:]
combined=change(combined,"{read('spoj/glass.css')}","{read('spoj/glass.css')}{read('spoj/credit.css')}")
combined=change(combined,"{read('spoj/header.js')}","{read('spoj/header.js')}{read('spoj/credit.js')}")
exec(Path('spoj/assets.py').read_text())
exec(compile(combined,'prelet/build.py','exec'))

# Reuse both scenes in an independent viewer without the landing page controls.
comparison=Path('prelet/main.js').read_text().split('const town=generate')[0]
comparison=comparison.replace("from './","from '../prelet/").replace('terrain(T,group)','originalTerrain(T,group)').replace('zagreb,terrain','zagreb,terrain as originalTerrain')
comparison="import {terrain} from './city'\nimport {campus} from './fer'\n"+comparison
comparison=change(comparison,'function generate(city)','function generate(city,mode)')
comparison=change(comparison,'else{entrance(tools);',"else if(mode){campus(group,tools,mode)}else{entrance(tools);")
comparison=hybridImports+change(comparison,'if(city){originalTerrain', "if(typeof city==='function')city(tools);else if(mode==='hybrid')hybridFER(group,tools);else if(city){originalTerrain")
comparison+=Path('tlocrt/models.js').read_text()
subprocess.run([esbuild,'--bundle','--minify','--outfile=models.bundle.js'],cwd='tlocrt',input=comparison,text=True,env={**os.environ,'NODE_PATH':str(modules)},check=True)
