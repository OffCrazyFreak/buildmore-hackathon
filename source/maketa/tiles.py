from PIL import Image
from concurrent.futures import ThreadPoolExecutor
from urllib.request import urlopen
import io
img=Image.new("RGB",(1024,1024))
def get(k):
 x=k%4;y=k//4
 t=Image.open(io.BytesIO(urlopen(f'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/{186937+y}/{285402+x}').read()))
 img.paste(t,(256*x,256*y))
list(ThreadPoolExecutor(5).map(get,range(16)))
img.save("southtop.jpg")
