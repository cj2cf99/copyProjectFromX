"""从已有官方地形和沿线、邻县的 N03 生成统一坐标的带边缘像素的地图块。"""
import json
import math
import sys
import zipfile
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

source = Path(sys.argv[1])
assets = Path(__file__).resolve().parents[1] / 'assets'
out = assets / 'map'
out.mkdir(exist_ok=True)
A, B = math.cos(math.radians(40)), math.sin(math.radians(40))
base = Image.open(assets / 'terrain.webp').convert('RGBA')
coast = Image.open(assets / 'coast.webp').convert('RGBA')
polygons = []
# 沿线三地和总览内相邻的埼玉、千叶、山梨共同决定陆海，行政界以外仍有陆地。
for pref in (11, 12, 13, 14, 19, 22):
    with zipfile.ZipFile(source / f'N03-{pref}.zip') as archive:
        data = json.loads(archive.read(next(n for n in archive.namelist() if n.endswith('.geojson'))))
    for feature in data['features']:
        geo = feature['geometry']
        for poly in (geo['coordinates'] if geo['type'] == 'MultiPolygon' else [geo['coordinates']]):
            rings = []
            for ring in poly:
                ll = np.asarray(ring)[:, :2]
                east, north = (ll[:,0]-139.36)*90.7, (ll[:,1]-35.42)*111.1
                rings.append(np.column_stack((-A*east-B*north, -B*east+A*north)))
            r = rings[0]
            polygons.append((pref, r.min(axis=0), r.max(axis=0), rings))

def raster(x, y, w, h, unit):
    shape = round(w*unit), round(h*unit)
    rect = ((x+115)*8, (y+94)*8, (x+w+115)*8, (y+h+94)*8)
    pic = base.transform(shape, Image.Transform.EXTENT, rect, Image.Resampling.BILINEAR)
    if unit > 2 and x < 38 and x+w > -45 and y < 5 and y+h > -42:
        patch = coast.transform(shape, Image.Transform.EXTENT, ((x+45)*30,(y+42)*30,(x+w+45)*30,(y+h+42)*30), Image.Resampling.BILINEAR)
        left, top = max(0,round((-45-x)*unit)), max(0,round((-42-y)*unit))
        right, bottom = min(shape[0],round((38-x)*unit)), min(shape[1],round((5-y)*unit))
        if right>left and bottom>top:
            pic.paste(patch.crop((left,top,right,bottom)),(left,top))
    mask = Image.new('L',shape)
    draw = ImageDraw.Draw(mask)
    for pref, lo, hi, rings in polygons:
        if hi[0]<x or lo[0]>x+w or hi[1]<y or lo[1]>y+h: continue
        for i,r in enumerate(rings):
            points = [tuple(p) for p in ((r-[x,y])*unit).round().astype(int).tolist()]
            draw.polygon(points, fill=pref if i==0 else 0)
    rgb = np.asarray(pic).copy()
    ids = np.asarray(mask)
    yy,xx = np.mgrid[0:shape[1],0:shape[0]]
    wx,wy=x+(xx+.5)/unit,y+(yy+.5)/unit
    lon=139.36+(-A*wx-B*wy)/90.7
    lat=35.42+(-B*wx+A*wy)/111.1
    water=(rgb[:,:,0].astype(int)+14<rgb[:,:,2]) | (rgb[:,:,3]<160)
    # 沿线范围内用六地完整的行政海岸线裁切，外围继续使用地理院地形。
    corridor=((lon>138.76)&(lon<139.84)&(lat>34.93)&(lat<35.77))
    water=np.where(corridor,ids==0,water & (ids==0))
    coastal_land=(ids!=0)&(rgb[:,:,2].astype(int)>rgb[:,:,0].astype(int)+12)
    rgb[coastal_land,:3]=[222,215,178]
    for pref,colour in [(13,[213,195,158]),(22,[169,185,143])]:
        region=ids==pref
        rgb[region,:3]=(rgb[region,:3]*.78+np.array(colour)*.22).astype('uint8')
    edge=np.asarray(mask.filter(ImageFilter.MaxFilter(3)))!=np.asarray(mask.filter(ImageFilter.MinFilter(3)))
    rgb[edge & ~water,:3]=(rgb[edge & ~water,:3]*.84+[12,15,12]).astype('uint8')
    rgb[:,:,3]=np.where(water,0,255)
    return Image.fromarray(rgb)

raster(-115,-94,230,174,2).save(out/'overview.webp',lossless=True,method=4)
unit, size = 24, 16
for j in range(-3,2):
    for i in range(-5,5):
        # 四周各加一像素，双线性过滤在相邻图块接缝处能取到同一地面。
        tile=raster(i*size-1/unit,j*size-1/unit,size+2/unit,size+2/unit,unit)
        tile.save(out/f'{i}_{j}.webp',quality=86,alpha_quality=100,method=4)
print('tiles=50 each=386x386 overview=460x348')
