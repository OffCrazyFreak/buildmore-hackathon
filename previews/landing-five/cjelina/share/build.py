from pathlib import Path as P
import json,shutil
import os
os.chdir(P(__file__).resolve().parents[1])
legacy=P('share/key').read_text().strip() if P('share/key').is_file() else ''
out=P('share/public')
out.mkdir(parents=True,exist_ok=True)
(out/'spoj').mkdir(exist_ok=True)
shutil.rmtree(out/"spoj/assets",ignore_errors=True)
shutil.copytree("spoj/assets",out/"spoj/assets",dirs_exist_ok=True)
for script in ["scene.js","levels.js"]:shutil.copyfile("spoj/"+script,out/"spoj"/script)
# The jury's scoring sheet is printed for the judges, not published.
for file in P('spoj/docs').glob('*.pdf'):
    if file.name!='BuildMore-ocjenjivanje.pdf':shutil.copyfile(file,out/'spoj'/file.name)
for file in P('spoj').glob('orbit-*.webm'):shutil.copyfile(file,out/'spoj'/file.name)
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
# Direct routes share one page and one set of scene assets.
page=P('spoj/index.html').read_text()
(out/'index.html').write_text(page.replace('<meta charset="utf-8">','<meta charset="utf-8"><base href="/spoj/">',1))
routes=json.loads(P('spoj/ui/routes.json').read_text())
for slug in routes['sections'].values():
 if not slug:continue
 folder=out/slug
 folder.mkdir(exist_ok=True)
 link=folder/'index.html'
 if not link.is_symlink():link.symlink_to('../index.html')
P('share/wrangler.json').write_text(json.dumps(dict(name='buildmore-pregled',compatibility_date='2026-01-01',workers_dev=False,preview_urls=False,routes=[dict(pattern="preview.buildmore.pingai.eu",custom_domain=True)],assets=dict(directory='./public'))))
print(out)
