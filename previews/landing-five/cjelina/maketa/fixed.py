from base64 import b64encode
from pathlib import Path

def still(name):
 def image(width):
  pixels=Path(f'maketa/{name}{width}.png').read_bytes()
  return 'data:image/png;base64,'+b64encode(pixels).decode()
 return f'''<picture class="fer-fixed" style="display:block;pointer-events:none;user-select:none">
 <source media="(max-width:520px)" srcset="{image(375)}">
 <img draggable="false" style="display:block;width:100%;height:auto" src="{image(1440)}" alt="FER iz Unske. Glavni ulaz vodi u zgradu B s dvoranom B5. Desno je zgrada A s učionicama A-201 i A-202, zatim D. Neboder C je lijevo.">
 </picture>'''
