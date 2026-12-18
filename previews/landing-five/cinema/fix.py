from pathlib import Path as P
import base64,re
root=P('..')
def fix(s):
 return s.replace('Math.min(1 / 30, (now - last) / 1000)','Math.max(0, Math.min(1 / 30, (now - last) / 1000))').replace('last = performance.now();','last = 0;').replace('const dt = Math.max(0, Math.min(1 / 30, (now - last) / 1000));','const dt = last ? Math.max(0, Math.min(1 / 30, (now - last) / 1000)) : 0;')
for f in [root/'sparks.js',root/'sparks.html',*P('.').glob('*.html'),*(root/'studio').glob('*.html'),root/'BuildMore.html']:
 s=f.read_text()
 if 'const pages=' in s:
  s=re.sub("(?<=')[A-Za-z0-9+/=]{2000,}(?=')",lambda m:base64.b64encode(fix(base64.b64decode(m[0]).decode()).encode()).decode(),s)
 else:s=fix(s)
 if s!=f.read_text():f.write_text(s)
