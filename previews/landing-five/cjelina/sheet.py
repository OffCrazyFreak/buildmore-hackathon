from PIL import Image
import sys
names=sys.argv[1:]
out=Image.new('RGB',(1400,262*len(names)))
for j,n in enumerate(names):
 for i,part in enumerate('home about theme schedule partners faq apply'.split()):
  for w,x,y,size in [(1440,0,0,(196,122)),(375,55,123,(63,136))]:
   out.paste(Image.open(f'shots/{n}-{w}-{part}.jpg').resize(size),(200*i+x,262*j+y))
out.save('sheet.jpg',quality=92)
