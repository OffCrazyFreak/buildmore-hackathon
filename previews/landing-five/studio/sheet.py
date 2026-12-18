from PIL import Image
out=Image.new('RGB',(1260,3*340))
for i,n in enumerate(['nova','ulaz','val','radar','kosara']):
 for w,x,size in [(1440,0,(480,300)),(375,482,(144,312))]:
  out.paste(Image.open(n+str(w)+'.jpg').resize(size),(i%2*630+x,i//2*340))
out.save('sheet.jpg',quality=90)
