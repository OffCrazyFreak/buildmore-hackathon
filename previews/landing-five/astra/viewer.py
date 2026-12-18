import base64,json
from pathlib import Path
encoded=[base64.b64encode(Path(s+'/index.html').read_bytes()).decode() for s in 'abc']
Path('BuildMore.html').write_text('''<!doctype html>
<html lang="hr">
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>BuildMore / Astra</title>
<style>
*{box-sizing:border-box}
body{margin:0;background:#171917;color:#eee;font:14px system-ui;display:flex;flex-direction:column;height:100dvh}
header,nav,aside{display:flex;align-items:center;gap:6px}
header{padding:9px 16px;justify-content:space-between;border-bottom:1px solid #ffffff20}
b{font:600 13px monospace;letter-spacing:.04em}
button{color:inherit;background:transparent;border:1px solid #ffffff25;border-radius:8px;font:inherit;min-height:38px;padding:0 16px;cursor:pointer}
button:hover{background:#ffffff16}
button[aria-pressed=true]{color:#10210e;background:#b1fa87;border-color:transparent}
main{flex:1;min-height:0;display:grid;place-items:center;background:radial-gradient(#ffffff15 .9px,transparent 1px) 0 0/14px 14px;grid-template-rows:minmax(0,1fr)}
iframe{display:block;width:100%;height:100%;border:0;background:#060806}
main.phone iframe{max-width:375px;max-height:812px;box-shadow:0 0 0 1px #ffffff38}
@media(max-width:850px){b{display:none}header{justify-content:center;padding:7px;gap:10px}button{padding:0 9px;font-size:13px}}
@media(max-width:560px){aside{display:none}nav{width:100%}button{flex:1;padding:0 5px}}
</style>
<header><b>BUILDMORE / 03</b>
<nav aria-label="Odaberi verziju"><button>A · Plakat</button><button>B · Konzola</button><button>C · Market</button></nav>
<aside><button id="phone" aria-pressed="false">Mobitel</button><button id="full">Cijeli zaslon</button></aside></header>
<main><iframe title="BuildMore"></iframe></main>
<script>
const files='''+json.dumps(encoded)+''';
const tabs=[...document.querySelectorAll('nav button')],screenView=document.querySelector('iframe');
function load(i){
 tabs.forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
 const text=new TextDecoder().decode(Uint8Array.from(atob(files[i]),ch=>ch.charCodeAt(0)))
 screenView.srcdoc=text.replace(/<head[^>]*>/i,t=>t+'<base href="about:srcdoc">')
 screenView.title=tabs[i].innerText
}
tabs.forEach((b,j)=>b.onclick=()=>load(j))
document.querySelector('#phone').onclick=function(){this.setAttribute('aria-pressed',document.querySelector('main').classList.toggle('phone'))}
document.querySelector('#full').onclick=()=>screenView.requestFullscreen()
if(!document.fullscreenEnabled)document.querySelector('#full').hidden=true
load(0)
</script></html>''')
