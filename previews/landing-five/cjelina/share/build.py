from pathlib import Path as P
import json,re,shutil
import os
os.chdir(P(__file__).resolve().parents[1])
legacy=P('share/key').read_text().strip() if P('share/key').is_file() else ''
out=P('share/public')
out.mkdir(parents=True,exist_ok=True)
names=['spoj']
for n in names:
 missing=[f'shots/{n}-{width}-{part}.jpg' for width in (375,1440) for part in 'home about theme schedule partners faq apply'.split() if not P(f'shots/{n}-{width}-{part}.jpg').exists()]
 if missing:
  import subprocess
  subprocess.run(['node','qa.cjs',n],check=True)
  assert all(P(file).exists() for file in missing)
 (out/n).mkdir(exist_ok=True)
 shutil.copyfile(n+'/index.html',out/n/'index.html')
shutil.copytree("spoj/assets",out/"spoj/assets",dirs_exist_ok=True)
for script in ["scene.js","levels.js"]:shutil.copyfile("spoj/"+script,out/"spoj"/script)
for file in P('spoj').glob('orbit-*.webm'):shutil.copyfile(file,out/'spoj'/file.name)
for file in P('shots').glob('spoj-*.jpg'):shutil.copyfile(file,out/file.name)
if legacy:(out/'_redirects').write_text(f'/{legacy} / 302\n/{legacy}/ / 302\n/{legacy}/* /:splat 302\n')
(out/'_headers').write_text('''/*
  X-Robots-Tag: noindex, nofollow, noarchive
  Referrer-Policy: no-referrer
  X-Content-Type-Options: nosniff
  X-Frame-Options: SAMEORIGIN
  Cache-Control: private, no-store
''')
(out/'robots.txt').write_text('User-agent: *\nDisallow: /\n')
(out/'404.html').write_text('<!doctype html><title>404</title>404')
# Serve the tour at the root and resolve the local scene assets beside its source.
page=(out/'spoj/index.html').read_text()
page=page.replace('<meta charset="utf-8">','<meta charset="utf-8"><base href="spoj/">',1)
(out/'index.html').write_text(page.replace('href="#','href="../#'))
P('share/wrangler.json').write_text(json.dumps(dict(name='buildmore-pregled',compatibility_date='2026-01-01',workers_dev=False,preview_urls=False,routes=[dict(pattern="preview.buildmore.pingai.eu",custom_domain=True)],assets=dict(directory='./public'))))
print(out)
