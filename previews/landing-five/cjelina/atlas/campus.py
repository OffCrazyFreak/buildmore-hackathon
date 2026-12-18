# Plan Sveučilišta, pogled iz Unske, istok lijevo, jug desno.
from math import sin,cos
def pt(x,y,z=0):
 return (round(65+x*1.04+y*.42,1),round(260-x*.21+y*.63-z,1))
def path(points,fill,stroke='#10251e',width=1):
 return '<polygon points="'+' '.join('%s,%s'%pt(*p) for p in points)+f'" fill="{fill}" stroke="{stroke}" stroke-width="{width}"/>'
def block(x,y,w,d,h,levels,active=False):
 r,b=x+w,y+d
 face,side,roof=('#41785d','#2b584c','#b2e684') if active else ('#36544e','#233d38','#75958a')
 s=path([(x,y),(r,y),(r,b),(x,b)],face)
 s+=path([(x,y),(x,b),(x,b,h),(x,y,h)],side)
 s+=path([(x,b),(r,b),(r,b,h),(x,b,h)],face)
 for k in range(levels):
  z=4+k*(h-4)/levels
  for a in range(x+3,r-5,9):
   s+=path([(a,b,z),(a+6,b,z),(a+6,b,z+6),(a,b,z+6)],'#d6ff96' if active and (a+k)%7<2 else '#102d2a','none')
  for a in range(y+4,b-6,9):
   s+=path([(x,a,z),(x,a+6,z),(x,a+6,z+6),(x,a,z+6)],'#122e29','none')
 s+=path([(x,y,h),(r,y,h),(r,b,h),(x,b,h)],roof)
 s+=path([(x+3,y+3,h),(r-3,y+3,h),(r-3,b-3,h),(x+3,b-3,h)],'none','#d2fadc88')
 return s
def pin(x,y,txt,dy,w,hot=False):
 color='#c1fa63' if hot else '#e4f6e8'
 return f'<path d="M{x} {y}v{dy}" stroke="{color}" stroke-width="2"/><circle cx="{x}" cy="{y}" r="5" fill="{color}" stroke="#082015"/><rect x="{x-w/2}" y="{y+dy-19}" width="{w}" height="38" rx="9" fill="{color}"/><text x="{x}" y="{y+dy+7}" text-anchor="middle" fill="#091a14" font-size="21" font-weight="700">{txt}</text>'
def campus():
 s='<svg viewBox="0 0 720 480" class="campus" role="img" aria-label="Pogled iz Unske. Slijeva su neboder C, zgrada B s glavnim ulazom, A i D."><use href="#terrain" width="720" height="480" opacity=".48"/>'
 s+=path([(-22,-18),(512,-18),(512,300),(-22,300)],'#16342c','#507961')
 for x in [57,258,348]:
  for y in range(75,175,21):
   a,b=pt(x,y)
   s+=f'<circle cx="{a}" cy="{b}" r="8" fill="#468458" stroke="#132d24"/>'
 for box in [(0,0,42,30,18,1),(75,0,180,69,32,2),(277,39,65,35,42,3),(370,0,121,76,33,2),(4,72,476,10,14,1),(0,50,48,116,146,11),(88,84,153,75,38,2,True),(277,84,65,79,61,4,True),(390,88,87,76,59,4),(0,162,465,12,14,1),(0,179,48,48,27,2),(83,175,161,39,17,1,True),(277,175,65,48,61,4,True),(370,176,35,106,38,3),(470,132,27,148,38,3),(405,252,65,28,38,3)]:
  s+=block(*box)
 s+=path([(144,214,1),(188,214,1),(188,238,1),(144,238,1)],'#97bf83')
 s+=pin(*pt(23,105,146),'C',-58,44)+pin(*pt(161,112,38),'B · B5',-106,94,True)+pin(*pt(304,116,61),'A · A-201 i A-202',-119,195,True)+pin(*pt(441,120,59),'D',-90,44)
 s+=pin(*pt(166,222),'Glavni ulaz · Unska 3',66,236,True)
 return s+'</svg>'
