"""Draw the Earth textures in the Tema map style from Natural Earth outlines (public domain).

Red is land, green is the distance to a coast and blue the distance to a country border,
so the shader draws lines of the same width at any zoom.
Distances are measured to the vector lines, so a close zoom stays smooth.
Needs numpy and Pillow: python earth.py <folder with ne_*.geojson>
"""
import json,sys
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw

data=Path(sys.argv[1])
assets=Path(__file__).resolve().parent/'assets'
reach=4


def shapes(name,kind):
    for feature in json.loads((data/f'{name}.geojson').read_text())['features']:
        geometry=feature['geometry']
        parts=geometry['coordinates'] if geometry['type'].startswith('Multi') else [geometry['coordinates']]
        for part in parts:
            yield from (part if kind=='polygon' else [part])


def canvas(box,width,height):
    west,south,east,north=box
    def point(lon,lat):
        return ((lon-west)/(east-west)*width,(north-lat)/(north-south)*height)
    return point


def lines(point,rings,width,height):
    distance=np.full((height,width),float(reach),np.float32)
    for ring in rings:
        xy=[point(lon,lat) for lon,lat in ring]
        for (ax,ay),(bx,by) in zip(xy,xy[1:]):
            if abs(ax-bx)>width/2:
                continue
            left,right=max(0,int(min(ax,bx)-reach)),min(width,int(max(ax,bx)+reach)+1)
            top,bottom=max(0,int(min(ay,by)-reach)),min(height,int(max(ay,by)+reach)+1)
            if left>=right or top>=bottom:
                continue
            x,y=np.meshgrid(np.arange(left,right)+.5,np.arange(top,bottom)+.5)
            dx,dy=bx-ax,by-ay
            along=np.clip(((x-ax)*dx+(y-ay)*dy)/max(dx*dx+dy*dy,1e-9),0,1)
            gap=np.hypot(x-ax-along*dx,y-ay-along*dy)
            np.minimum(distance[top:bottom,left:right],gap,out=distance[top:bottom,left:right])
    return np.uint8(np.round(np.clip(1-distance/reach,0,1)*255))


def texture(scale,box,width,height,out):
    point=canvas(box,width,height)
    land=Image.new('L',(width,height),0)
    draw=ImageDraw.Draw(land)
    for ring in shapes(f'ne_{scale}_land','polygon'):
        draw.polygon([point(lon,lat) for lon,lat in ring],fill=255)
    coast=lines(point,shapes(f'ne_{scale}_coastline','line'),width,height)
    borders=lines(point,shapes(f'ne_{scale}_admin_0_boundary_lines_land','line'),width,height)
    Image.fromarray(np.dstack([np.asarray(land),coast,borders])).save(assets/out,lossless=True,method=6)


# Each level is about four times sharper, so the shader never stretches one more than twice.
texture('50m',(-180,-90,180,90),4096,2048,'earth.webp')
texture('10m',(-12,28,44,64),2560,1646,'earth-europe.webp')
texture('10m',(12,41,21,47.5),1152,832,'earth-croatia.webp')
