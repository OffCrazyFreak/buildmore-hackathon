from PIL import Image
out=Image.new('RGB',(1100,1100))
for i,n in enumerate(['jutro','ponoc']):
 for j,k in enumerate('home about theme schedule partners faq apply'.split()):
  a=Image.open('shots/%s-1440-%s.jpg'%(n,k))
  w=550 if not j else 180
  a.thumbnail((w,350))
  out.paste(a,(550*i+(j and (j-1)%3*182),0 if not j else 350+(j-1)//3*116))
  a=Image.open('shots/%s-375-%s.jpg'%(n,k))
  a.thumbnail((153 if not j else 130,340))
  out.paste(a,(550*i+([0,1,4,6].index(j)*136 if j in [0,1,4,6] else 0),600)) if j in [0,1,4,6] else None
out.crop((0,0,1100,935)).save('doodles/check.jpg')
