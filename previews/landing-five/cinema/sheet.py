from PIL import Image
out=Image.new('RGB',(800,1160))
for i,n in enumerate(['premijera','prototip','obzor']):
 for w,x,size in [(1440,0,(610,381)),(375,615,(176,381))]:
  out.paste(Image.open(n+str(w)+'.jpg').resize(size),(x,i*386))
out.save('sheet.jpg',quality=90)
