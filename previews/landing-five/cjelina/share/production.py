"""Turn the Spoj preview in share/public into the public site for buildmore.pingai.eu.

Run share/build.py first. Writes scratch/official-worker/public, which the `buildmore` Worker serves.
"""
import json,re,shutil
from pathlib import Path as P

site='https://buildmore.pingai.eu'
title='BuildMore 2027 | Studentski AI hackathon na FER-u u Zagrebu'
description='Od 15. do 17. siječnja 2027. na FER-u u Zagrebu uz AI agente izradi prototip koji koristi javne cjenike trgovina. Sudjeluj besplatno, samostalno ili u timu do četiri člana.'
teaser='Što ti se čini preveliko za jedan vikend? Od 15. do 17. siječnja na FER-u u Zagrebu uz AI agente pretvori javne cjenike trgovina u prototip vlastite ideje.'
image=f'{site}/buildmore.jpg'
alt='BuildMore, studentski AI hackathon na FER-u u Zagrebu, od 15. do 17. siječnja 2027.'
source,out=P('share/public'),P('../../official-worker/public')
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
head=f'''<title>{title}</title>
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

page=(source/'index.html').read_text()
page=re.sub(r"connect-src [^\"]*",'connect-src \'self\'',page,count=1)
assert page.count('<meta name="robots" content="noindex">')==1 and page.count('<title>BuildMore Hackathon</title>')==1
page=page.replace('<meta name="robots" content="noindex">\n','').replace('<title>BuildMore Hackathon</title>',head)

shutil.rmtree(out,ignore_errors=True)
shutil.copytree(source,out,symlinks=False,ignore=shutil.ignore_patterns('_redirects','_headers','robots.txt'))
# Every route serves the same page, so they all carry the production head.
for index in out.rglob('index.html'):
 index.write_text(page)
shutil.copyfile('share/buildmore.jpg',out/'buildmore.jpg')
(out/'robots.txt').write_text(f'User-agent: *\nAllow: /\n\nSitemap: {site}/sitemap.xml\n')
(out/'sitemap.xml').write_text(f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>{site}/</loc></url></urlset>\n')
(out/'_headers').write_text('''/*
  Referrer-Policy: strict-origin-when-cross-origin
  X-Content-Type-Options: nosniff
  X-Frame-Options: SAMEORIGIN
/spoj/*.pdf
  X-Robots-Tag: noindex
/spoj/assets/*
  Cache-Control: public, max-age=86400
''')
