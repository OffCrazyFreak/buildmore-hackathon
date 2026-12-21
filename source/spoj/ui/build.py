"""Compose Spoj from shared landing content and the local scene controls."""
from pathlib import Path
from hashlib import sha256
import re
import subprocess
from bs4 import BeautifulSoup

root = Path('spoj')


def read(name):
    return (root / name).read_text()


def bundle(names, extension):
    return '\n'.join(read(f'{name}.{extension}') for name in names.split())


def scene_panel(section):
    placement = 'map' if section['id'] == 'prices' else 'side'
    return f'<div class="scene-panel" data-placement="{placement}">{section}</div>'


def wall_brand():
    brand = BeautifulSoup(read('hero.html'), 'html.parser').div
    brand.select_one('.cue').decompose()
    brand.attrs = {'id': 'wallBrand'}
    brand.h1.name = 'h2'
    return brand


def application():
    return BeautifulSoup(read('ui/form.html'), 'html.parser')


def wall_documents():
    return BeautifulSoup('<div id="wallDocs" role="group" aria-label="Dokumenti"><a href="BuildMore-pravilnik.pdf" target="_blank" rel="noopener">Pravilnik</a><span aria-hidden="true">·</span><a href="BuildMore-privatnost.pdf" target="_blank" rel="noopener">Privatnost</a></div>', 'html.parser')


def own_base(shared):
    """Spoj's own copy of the Prelet base, with the font and fallback image Prelet already encoded."""
    data = {kind: re.search(rf'{kind};base64,([^)]+)\)', shared).group(1) for kind in ('font/woff2', 'image/webp')}
    return read('base.css').replace('FONTDATA', data['font/woff2']).replace('FERDATA', data['image/webp'])


def lint():
    """Stop the build when a stylesheet uses a raw size instead of a token from tokens.css."""
    subprocess.run(['npx', '--yes', 'stylelint@16.26.1', '--config', '.stylelintrc.json', '*.css', 'ui/*.css', 'maps/*.css', '--ignore-pattern', 'tokens.css'], cwd=root, check=True)


def build(landing, base_css, anchors, form_script, partners, faq):
    photo = BeautifulSoup(str(partners), 'html.parser').select_one('#kontakt img')['src']
    partners = read('ui/partners.html').replace('PHOTO', photo)
    faq = read('faq.html')
    content = BeautifulSoup(landing.split('<main>', 1)[1].split('</main>', 1)[0], 'html.parser')
    for section in BeautifulSoup(read('copy.html'), 'html.parser').find_all('section'):
        content.select_one('#' + section['id']).replace_with(section)
    for button in content.select('nav button'):
        if button.string == 'Pitanja':
            button.string = 'FAQ'
    goal = BeautifulSoup(read('goal.html'), 'html.parser').section
    panels = '\n'.join(scene_panel(section) for section in [goal, *content.find_all('section', recursive=False)])
    anchors = anchors.replace('<div data-tour="home"></div>', '<div data-tour="home"></div><div data-tour="goal"></div>')
    lint()
    styles = bundle('tokens plan hall region hero wall header glass credit ui/panels ui/ideas ui/form ui/partners ui/poster ui/edge-fade maps/styles', 'css')
    base_css = own_base(base_css)
    scripts = bundle('region sparks orbit ui/landmark ui/poster renderer tap header credit ui/routes maps/atlas maps/cities maps/view earth tour ui/hint ui/ideas ui/edge-fade ui/analytics', 'js')
    scene_version = sha256((root / 'scene.js').read_bytes()).hexdigest()[:12]
    page = f'''<!doctype html><html lang="hr"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<meta http-equiv="Content-Security-Policy" content="form-action 'none';connect-src http://127.0.0.1:8743/spoj/orbit-1344.webm http://127.0.0.1:8743/spoj/orbit-576.webm http://127.0.0.1:8743/spoj/teams.json http://127.0.0.1:8743/spoj/assets/earth.webp http://127.0.0.1:8743/spoj/assets/earth-europe.webp http://127.0.0.1:8743/spoj/assets/earth-croatia.webp">
<title>BuildMore Hackathon</title><script>const sceneURL='scene.js?v={scene_version}';
// Starting the 3D worker while the rest of the page parses saves its download and parse time.
const earlyScene=location.protocol!=='file:'&&window.Worker&&HTMLCanvasElement.prototype.transferControlToOffscreen?new Worker(sceneURL):null
if(earlyScene)earlyScene.onerror=()=>{{earlyScene.failed=true}}
if(earlyScene&&/^\/(ideje|raspored)\/?$/.test(location.pathname))earlyScene.postMessage({{warm:true}})</script><style>{base_css}
{styles}</style><body>
{anchors}
<main>
{read('header.html')}
<canvas id="field" aria-hidden="true"></canvas>
<canvas id="earth" aria-hidden="true"></canvas>
<canvas id="world"></canvas><canvas id="sky" aria-label="BuildMore"></canvas>
{read('hero.html')}
{content.select_one('#pins')}
<div id="panels">{panels}</div>
{read('credit.html')}
<div id="room"><div id="videoWall">
<canvas id="wallField" aria-hidden="true"></canvas>
{wall_brand()}
<div class="screen">
{content.nav}
<article>{application()}</article><article>{partners}</article><article><h2>Česta pitanja</h2>{faq}</article>
</div>
{wall_documents()}
</div></div>
</main>
<b id="landmark"></b>
<script>const institutions={read('ui/institutions.json')};
{read('ui/form.js')}</script>
<script>const routes={read('ui/routes.json')};
const region={read('assets/region.json')};
const borderData="{read('maps/borders.path')}";
{scripts}</script></body></html>'''
    (root / 'index.html').write_text(page.replace(' ↗', ''))
