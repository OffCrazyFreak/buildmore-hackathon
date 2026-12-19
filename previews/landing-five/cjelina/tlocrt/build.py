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
from runpy import run_path
run_path('spoj/assets.py')
run_path('spoj/ui/build.py')['build'](html, css, anchors, form, partners, faq)

# Reuse both scenes in an independent viewer without the landing page controls.
comparison=Path('prelet/main.js').read_text().split('const town=generate')[0]
comparison=comparison.replace("from './","from '../prelet/").replace('terrain(T,group)','originalTerrain(T,group)').replace('zagreb,terrain','zagreb,terrain as originalTerrain')
comparison="import {terrain} from './city'\nimport {campus} from './fer'\n"+comparison
comparison=change(comparison,'function generate(city)','function generate(city,mode)')
comparison=change(comparison,'else{entrance(tools);',"else if(mode){campus(group,tools,mode)}else{entrance(tools);")
comparison=hybridImports+change(comparison,'if(city){originalTerrain', "if(typeof city==='function')city(tools);else if(mode==='hybrid')hybridFER(group,tools);else if(city){originalTerrain")
comparison+=Path('tlocrt/models.js').read_text()
subprocess.run([esbuild,'--bundle','--minify','--outfile=models.bundle.js'],cwd='tlocrt',input=comparison,text=True,env={**os.environ,'NODE_PATH':str(modules)},check=True)
