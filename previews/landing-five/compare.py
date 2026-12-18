from pathlib import Path
import base64
labels=['Kocka','Plakat','Krajolik','Vrpca','Račun','Iskre']
names=['cube','poster','terrain','wave','paper','sparks']
buttons=''.join(f'<button data-index="{i}">{label}</button>' for i,label in enumerate(labels))
pages=[base64.b64encode(Path(n+'.html').read_bytes()).decode() for n in names]
Path('BuildMore.html').write_text('''<!doctype html><html lang="hr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>BuildMore | Šest prijedloga</title>
<style>*{box-sizing:border-box}body{margin:0}nav{display:flex;justify-content:center;gap:4px;padding:6px 0;background:#191c19}button{font:600 clamp(11px,3vw,15px) Arial;border:none;border-radius:6px;padding:0 clamp(2px,1vw,22px);height:44px;background:transparent;color:#eee;cursor:pointer}button[aria-pressed=true]{color:#091a0a;background:#95f77a}iframe{display:block;width:100%;height:calc(100dvh - 56px);border:0;background:#090c0a}</style></head>
<body><nav aria-label="Odaberi izgled">'''+buttons+'''</nav><iframe title="BuildMore"></iframe>
<script>
const pages='''+str(pages)+''';
const frame=document.querySelector("iframe");
const buttons=document.querySelectorAll("button");
function show(index){
 for(const button of buttons)button.setAttribute("aria-pressed",Number(button.dataset.index)===index);
 const bytes=Uint8Array.from(atob(pages[index]),char=>char.charCodeAt(0));
 frame.srcdoc=new TextDecoder().decode(bytes).replace("<head>",'<head><base href="about:srcdoc">');
}
buttons.forEach((button,index)=>button.onclick=()=>show(index));
show(0);
</script></body></html>''')
