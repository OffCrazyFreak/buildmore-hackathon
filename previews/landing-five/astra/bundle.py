from pathlib import Path
import base64
pdf=base64.b64encode(Path('../BuildMore-pravilnik-nacrt.pdf').read_bytes()).decode()
for i in 'bc':
 f=Path(i+'/index.html')
 text=f.read_text()
 if 'JVBERi0' not in text:
  text=text.replace('src="../../BuildMore-pravilnik-nacrt.pdf"','data-draft').replace('href="../../BuildMore-pravilnik-nacrt.pdf"','data-draft')
  code="""<script>
  (()=>{const url=URL.createObjectURL(new Blob([Uint8Array.from(atob('"""+pdf+"""'),ch=>ch.charCodeAt(0))],{type:'application/pdf'}))
  document.querySelectorAll('[data-draft]').forEach(el=>{el[el.tagName==='A'?'href':'src']=url})})()
  </script>"""
  assert '</body>' in text
  f.write_text(text.replace('</body>',code+'</body>'))
