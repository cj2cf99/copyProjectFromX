"""从国土数值信息 N03 与地理院 DEM10B 制作离线地形。输入为边界压缩包及 z10 PNG 瓦片。"""
import io
import json
import math
import sys
import zipfile
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

source = Path(sys.argv[1])
assets = Path(__file__).resolve().parents[1] / "assets"
# 局地等距比例，水平轴朝西南，县内、相邻陆地与海域共用同一比例。
angle = math.radians(40)
A, B = math.cos(angle), math.sin(angle)
left, top, width, height, unit = -115, -94, 230, 174, 8
detail = len(sys.argv)>2 and sys.argv[2]=='island'
coast = len(sys.argv)>2 and sys.argv[2]=='coast'
if detail: left, top, width, height, unit = -6, -23, 14, 12, 72
if coast: left, top, width, height, unit = -45, -42, 83, 47, 30
W, H = width * unit, height * unit

def pixel(lon, lat):
    east, north = (lon - 139.36) * 90.7, (lat - 35.42) * 111.1
    return ((-A*east-B*north-left)*unit, (-B*east+A*north-top)*unit)

mask = Image.new("L", (W,H))
with zipfile.ZipFile(source / "N03-14.zip") as z:
    features = json.loads(z.read(next(p for p in z.namelist() if p.endswith(".geojson"))))["features"]
for feature in features:
    geometry=feature["geometry"]
    for poly in (geometry["coordinates"] if geometry["type"]=="MultiPolygon" else [geometry["coordinates"]]):
        part=ImageDraw.Draw(mask)
        part.polygon([pixel(*p[:2]) for p in poly[0]],fill=255)
        for ring in poly[1:]: part.polygon([pixel(*p[:2]) for p in ring],fill=0)

y,x=np.mgrid[0:H,0:W]
x=left+(x+.5)/unit
y=top+(y+.5)/unit
lon=139.36+(-A*x-B*y)/90.7
lat=35.42+(-B*x+A*y)/111.1
z=10
def mercator(level):
    extent=256*(2**level)
    return ((lon+180)*extent/360).astype(int),((1-np.arcsinh(np.tan(np.radians(lat)))/np.pi)*extent/2).astype(int)
elev=np.zeros((H,W),dtype=np.float32)
land=np.zeros((H,W),dtype=bool)
for prefix,level in ([('wide',8),('dem',10),('island',12)] if detail else [('wide',8),('dem',10)]):
    tx,ty=mercator(level)
    for file in sorted(source.glob(prefix+'-*.png')):
        _,sx,sy=file.stem.split('-')
        use=(tx//256==int(sx)) & (ty//256==int(sy))
        if not np.any(use): continue
        rgb=np.asarray(Image.open(file).convert('RGB'),dtype=np.int32)
        v=rgb[ty[use]%256,tx[use]%256]
        raw=v[:,0]*65536+v[:,1]*256+v[:,2]
        valid=raw!=8388608
        raw=np.where(raw>=8388608,raw-16777216,raw)
        elev[use]=np.where(valid,raw*.01,0);land[use]=valid
pref=np.asarray(mask)>0
if not detail and not coast:
    box=(((-44)-left)*unit,((-47)-top)*unit,(47-left)*unit,(40-top)*unit)
    mini=mask.crop(box).resize((273,261),Image.Resampling.LANCZOS)
    cut=Image.new('RGBA',mini.size,(133,152,111,0));cut.putalpha(mini)
    cut.save(assets/'outline.webp',lossless=True,method=5)
land|=pref
# 在神奈川沿海用行政多边形裁出泊位、防波堤和半岛的精确海陆交界。
coastal_domain=(lon>139.27)&(lon<139.77)&(lat<35.49)
land[coastal_domain]=pref[coastal_domain]
dy,dx=np.gradient(elev,1000/unit)
shade=np.clip((.57*dx+.82*dy)*1.23,-.36,.32)
levels=[0,55,180,450,900,1500,2400]
colors=np.array([[223,216,175],[199,201,150],[167,184,132],[140,165,119],[116,143,111],[143,151,123],[164,157,140]])
ink=np.stack([np.interp(np.maximum(elev,0),levels,colors[:,c]) for c in range(3)],axis=-1)
ink+=shade[:,:,None]*100
non=~pref
ink[non]=ink[non]*.45+np.array([239,229,202])*.55
# 每 200 米一条细等高带，地形阴影与实际栅格坡向一致。
contour=(np.mod(elev+4,200)<8)&(elev>150)
ink[contour]*=.94
edge=np.asarray(mask.filter(ImageFilter.MaxFilter(3)))>np.asarray(mask.filter(ImageFilter.MinFilter(3)))
ink[edge & land]=ink[edge & land]*.56+np.array([71,85,70])*.44
sea=~land
ink[sea]=[135,169,166]
# 东京湾及内陆湖泊保留地形底色；湘南外海留下透明窗口，现场绘制海浪。
def ease(v):
    u=np.clip(v,0,1)
    return u*u*(3-2*u)
sagami=sea*ease((lon-138.87)/.24)*ease((139.91-lon)/.26)*ease((35.43-lat)/.14)
alpha=np.uint8(np.rint(255*(1-sagami)))
rgba=np.dstack([np.clip(ink,0,255).astype(np.uint8),alpha])
Image.fromarray(rgba).save(assets/('enoshima.webp' if detail else 'coast.webp' if coast else 'terrain.webp'),lossless=True,method=5)
print('terrain',W,H,'prefecture pixels',int(pref.sum()),'sea pixels',int(sagami.sum()),'max elevation',float(elev[pref].max()))
