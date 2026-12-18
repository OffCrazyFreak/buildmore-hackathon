import sys
from PIL import Image
ds=sys.argv[1:]
out=Image.new('RGB',(1260,len(ds)*312))
for i,d in enumerate(ds):
 for j,k in enumerate(['','-lower']):
  for w,x,size in [(1440,0,(480,300)),(375,482,(144,312))]:
   out.paste(Image.open(d+str(w)+k+'.jpg').resize(size),(630*j+x,i*312))
out.save('sheet.jpg',quality=90)
