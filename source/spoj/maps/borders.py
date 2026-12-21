"""Extract static national borders and coasts from the same OpenFreeMap tiles as region.py."""
import math
import sys
from pathlib import Path
import mapbox_vector_tile as mvt
from shapely.geometry import box, shape
from shapely import get_parts

unit = 32400 / 128
origin = math.asinh(math.tan(math.radians(44.48))) * 16200 / math.pi
paths = []
for tile in sorted(Path(sys.argv[1]).glob('7-*')):
    _, col, row = map(int, tile.name.split('-'))
    data = mvt.decode(tile.read_bytes(), default_options={'y_coord_down': True})
    for key in ['boundary', 'water']:
        extent = data[key]['extent']
        bounds = box(0, 0, extent, extent)
        for feature in data[key]['features']:
            attrs = feature['properties']
            if key == 'water':
                if attrs['class'] != 'ocean':
                    continue
                lines = shape(feature['geometry']).boundary
            else:
                if attrs.get('admin_level') != 2 or attrs.get('maritime'):
                    continue
                lines = shape(feature['geometry'])
            for part in get_parts(lines.intersection(bounds)):
                if part.geom_type != 'LineString' or part.length < 15:
                    continue
                coords = []
                for x, y in part.simplify(6).coords:
                    a = (col - 64 + x / extent) * unit - 16.4 * 90
                    b = (row - 64 + y / extent) * unit + origin
                    coords.append(f'{a:.1f},{b:.1f}')
                paths.append('M' + ' '.join(coords))
Path(__file__).with_name('borders.path').write_text(''.join(paths))
