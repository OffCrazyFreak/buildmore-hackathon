"""Turn the Spoj preview in share/public into the public site for buildmore.pingai.eu.

Run share/build.py first. Writes ../public, which the `buildmore` Worker serves.
"""
import json,os,re,shutil
from pathlib import Path as P
os.chdir(P(__file__).resolve().parents[1])

site='https://buildmore.pingai.eu'
title='BuildMore 2027 | Studentski AI hackathon na FER-u u Zagrebu'
description='Od 15. do 17. siječnja 2027. na FER-u u Zagrebu uz AI agente izradi prototip koji koristi javne cjenike trgovina. Sudjeluj besplatno, samostalno ili u timu do četiri člana.'
teaser='Što ti se čini preveliko za jedan vikend? Od 15. do 17. siječnja na FER-u u Zagrebu uz AI agente pretvori javne cjenike trgovina u prototip vlastite ideje.'
image=f'{site}/buildmore.jpg?v=2'
alt='BuildMore, studentski AI hackathon na FER-u u Zagrebu, od 15. do 17. siječnja 2027.'
source,out=P('share/public'),P('../public')
event={
 '@context':'https://schema.org',
 '@type':'Event',
 'name':'BuildMore 2027',
 'description':'Studentski AI hackathon na kojem studenti istražuju dokle se danas može doći s umjetnom inteligencijom, uz javno dostupne cjenike trgovina. Otvaranje i finale održavaju se na FER-u, a na prototipu se može raditi i online.',
 'url':site+'/',
 'image':[image],
 'startDate':'2027-01-15T15:00:00+01:00',
 'endDate':'2027-01-17',
 'eventStatus':'https://schema.org/EventScheduled',
 'isAccessibleForFree':True,
 'offers':{'@type':'Offer','price':0,'priceCurrency':'EUR','availability':'https://schema.org/InStock','url':site+'/prijava/'},
 'inLanguage':'hr',
 'location':{'@type':'Place','name':'Fakultet elektrotehnike i računarstva (FER)','address':{'@type':'PostalAddress','streetAddress':'Unska 3','postalCode':'10000','addressLocality':'Zagreb','addressCountry':'HR'}},
 'organizer':{'@type':'Person','name':'Jakov Jakovac','url':site+'/partneri/'},
 'audience':{'@type':'EducationalAudience','educationalRole':'student'},
}
icons='''<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">'''
noscript='<noscript><p style="position:fixed;z-index:9;left:0;right:0;bottom:0;margin:0;padding:16px;text-align:center;background:#090c0a;color:#f5fff0;font:16px/1.45 system-ui,sans-serif">Za raspored, temu i prijavu uključi JavaScript u pregledniku. Hackathon je besplatan, od 15.01. do 17.01.2027. na FER-u u Zagrebu.</p></noscript>'
# Keyboard users skip the six header buttons. The link shows only while it has focus; a plain #hero link would follow the page's base tag to /spoj/.
skip='''<a class="skip" href="#hero" onclick="event.preventDefault();document.getElementById('hero').focus()">Preskoči na sadržaj</a><style>.skip{position:fixed;left:.5rem;top:-4rem;z-index:20;padding:.75rem 1rem;border:1px solid #b6ff9270;border-radius:12px;background:#090c0a;color:#f5fff0;font:600 1rem system-ui,sans-serif}.skip:focus{top:.5rem}</style>'''
head=f'''<title>{title}</title>
{icons}
<link rel="canonical" href="{site}/">
<meta name="description" content="{description}">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta property="og:type" content="website">
<meta property="og:locale" content="hr_HR">
<meta property="og:site_name" content="BuildMore">
<meta property="og:url" content="{site}/">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{teaser}">
<meta property="og:image" content="{image}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1440">
<meta property="og:image:height" content="900">
<meta property="og:image:alt" content="{alt}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{title}">
<meta name="twitter:description" content="{teaser}">
<meta name="twitter:image" content="{image}">
<meta name="twitter:image:alt" content="{alt}">
<script type="application/ld+json">{json.dumps(event,ensure_ascii=False)}</script>'''

def write_icons(folder):
 """Draw the logo mark from share/favicon.svg as PNG and ICO, for browsers and phones that skip SVG icons."""
 from PIL import Image,ImageDraw
 shutil.copyfile('share/favicon.svg',folder/'favicon.svg')
 scale=16
 def mark(size,radius=9):
  big=size*scale
  unit=big/50
  point=lambda x,y:((x+4)*unit,(y+9)*unit)
  image=Image.new('RGBA',(big,big))
  draw=ImageDraw.Draw(image)
  draw.rounded_rectangle((0,0,big-1,big-1),radius=radius*unit,fill='#06150f')
  for shape in [[(0,29),(13,3),(21,3),(8,29)],[(12,29),(25,3),(33,3),(20,29)],[(24,29),(33,11),(42,29)]]:
   draw.polygon([point(x,y) for x,y in shape],fill='#adff78')
  return image.resize((size,size),Image.LANCZOS)
 # Apple rounds the touch icon itself and wants it square and opaque.
 mark(180,radius=0).convert('RGB').save(folder/'apple-touch-icon.png')
 mark(48).save(folder/'favicon.ico',sizes=[(16,16),(32,32),(48,48)])


page=(source/'index.html').read_text()
page=re.sub(r"connect-src [^\"]*",'connect-src \'self\'',page,count=1)
assert page.count('<meta name="robots" content="noindex">')==1 and page.count('<title>BuildMore Hackathon</title>')==1
page=page.replace('<meta name="robots" content="noindex">\n','').replace('<title>BuildMore Hackathon</title>',head)
# Without scripts the tour cannot show its sections or the form, so the hero gets a plain note.
assert page.count('<body>\n')==1
page=page.replace('<body>\n','<body>\n'+skip+noscript+'\n',1)
assert page.count('<div id="hero" class="opening">')==1
page=page.replace('<div id="hero" class="opening">','<div id="hero" class="opening" tabindex="-1">',1)

# The orbit videos are not in git: building without them would drop them from public/ and from the next deploy.
if not list(P('spoj').glob('orbit-*.webm')):print('WARNING: no spoj/orbit-*.webm; public/ gets no orbit videos and the page falls back to stills.')
shutil.rmtree(out,ignore_errors=True)
shutil.copytree(source,out,symlinks=False,ignore=shutil.ignore_patterns('_redirects','_headers','robots.txt'))
# Every route serves the same page, so they all carry the production head.
for index in out.rglob('index.html'):
 index.write_text(page)
shutil.copyfile('share/buildmore.jpg',out/'buildmore.jpg')
write_icons(out)
# An unknown address gets a page in the hero's style: its type, glass button and the same sparks.
font=re.search(r'@font-face\{font-family:Flight;[^}]*\}',page).group(0)
not_found=P('share/not-found.html').read_text().replace('<!--ICONS-->',icons).replace('/*FONT*/',font).replace('/*TOKENS*/',P('spoj/tokens.css').read_text()).replace('/*SPARKS*/',P('spoj/sparks.js').read_text())
(out/'404.html').write_text(not_found)
(out/'robots.txt').write_text(f'User-agent: *\nAllow: /\n\nSitemap: {site}/sitemap.xml\n')
routes=json.loads(P('spoj/ui/routes.json').read_text())['sections'].values()
urls=''.join(f'<url><loc>{site}/{slug}{"/" if slug else ""}</loc></url>' for slug in routes)
(out/'sitemap.xml').write_text(f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{urls}</urlset>\n')
(out/'_headers').write_text('''/*
  Referrer-Policy: strict-origin-when-cross-origin
  X-Content-Type-Options: nosniff
  X-Frame-Options: SAMEORIGIN
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
/spoj/*.pdf
  X-Robots-Tag: noindex
/spoj/assets/*
  Cache-Control: public, max-age=86400
# The page asks for scene.js with a hash of its content in the query, so a new build gets a new address.
/spoj/scene.js
  Cache-Control: public, max-age=31536000, immutable
''')
