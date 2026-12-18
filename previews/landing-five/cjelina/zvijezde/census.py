import zipfile,xml.etree.ElementTree as ET
z=zipfile.ZipFile('census.xlsx')
strings=[''.join(t.itertext()) for t in ET.fromstring(z.read('xl/sharedStrings.xml'))]
for _,r in ET.iterparse(z.open('xl/worksheets/sheet3.xml')):
 if not r.tag.endswith('}row'):continue
 cells=[]
 for c in r[:9]:
  v=c.findtext('{*}v')
  cells.append(strings[int(v)] if c.get('t')=='s' else v)
 if len(cells)==9 and cells[5] and cells[6]=='sv.' and (cells[8] or '').isdigit() and int(cells[8])>15000: print(cells[5],cells[8])
 r.clear()
