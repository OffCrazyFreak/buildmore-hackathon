from urllib.request import urlopen
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
from io import BytesIO
ids='1522071820081-009f0129c71c 1517245386807-bb43f82c33c4 1521737711867-e3b97375f902 1504384308090-c894fdcc538d 1517694712202-14dd9538aa97 1504384764586-bb4cdc1707b0 1573164713714-d95e436ab8d6 1555066931-4365d14bab8c 1552664730-d307ca884978 1531482615713-2afd69097998'.split()
out=Image.new('RGB',(800,480))
def load(i):
 try:
  im=Image.open(BytesIO(urlopen('https://images.unsplash.com/photo-'+ids[i]+'?w=1500&q=85',timeout=6).read()))
  im.save(str(i)+'.jpg',quality=90);im.thumbnail((200,160));out.paste(im,(200*(i%4),160*(i//4)))
 except Exception as e:print(e)
list(ThreadPoolExecutor(10).map(load,range(len(ids))))
out.save('photos.jpg')
