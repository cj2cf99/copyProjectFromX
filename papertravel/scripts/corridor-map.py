"""将地理院高程、地球地图日本和湖面切成离线纸图。fetch 参数允许下载缺少的高程源图。"""
import concurrent.futures
import io
import json
import math
import struct
import subprocess
import sys
import time
import urllib.error
import urllib.request
from functools import lru_cache
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw,ImageFilter

root=Path(__file__).resolve().parents[1]; cache=Path(sys.argv[1])
out=root/'assets/corridor';out.mkdir(exist_ok=True)
tiles=cache/'corridor-dem';tiles.mkdir(exist_ok=True)
a,b=math.cos(math.radians(40)),math.sin(math.radians(40))
def grid(lon,lat):
    e=(lon-139.36)*90.7;n=(lat-35.42)*111.1
    return -a*e-b*n,-b*e+a*n
def geo(x,y):return 139.36+(-a*x-b*y)/90.7,35.42+(-b*x+a*y)/111.1
def merc(lon,lat,z):
    k=2**z
    return ((lon+180)*k/360,(1-np.arcsinh(np.tan(np.radians(lat)))/np.pi)*k/2)
ext=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import{extension}from './corridor-route.js';console.log(JSON.stringify(extension))"],cwd=root))
coords=[(139.803,35.715),(139.76,35.66),(139.63,35.45),(139.47,35.30),(139.18,35.27),(139.07,35.10)]+[p[1:] for p in ext]
cells=set()
for p,q in zip(coords,coords[1:]):
    x,y=grid(*p);xx,yy=grid(*q);steps=max(1,math.ceil(math.hypot(xx-x,yy-y)/7))
    for t in np.linspace(0,1,steps+1):
        cx=x+(xx-x)*t;cy=y+(yy-y)*t
        # 同时覆盖常规桌面、窄屏的纵向视野与邻近预取。
        for i in range(math.floor((cx-39)/32),math.floor((cx+39)/32)+1):
            for j in range(math.floor((cy-39)/32),math.floor((cy+39)/32)+1):cells.add((i,j))
# 四个方角都包入总览，视野外的邻县同样保留各自的陆地形状。
corners=[grid(lon,lat) for lon in (129.62,140.45) for lat in (30.82,36.35)]
left=min(p[0] for p in corners)-25;bottom=min(p[1] for p in corners)-25
right=max(p[0] for p in corners)+25;top=max(p[1] for p in corners)+25
rect=[math.floor(left),math.floor(bottom),math.ceil(right)-math.floor(left),math.ceil(top)-math.floor(bottom)]
def demkeys(z,box):
    x,y,w,h=box;arr=[merc(*geo(X,Y),z) for X in [x,x+w] for Y in [y,y+h]]
    return {(z,i,j) for i in range(int(min(p[0] for p in arr)),int(max(p[0] for p in arr))+1)
                 for j in range(int(min(p[1] for p in arr)),int(max(p[1] for p in arr))+1)}
keys=demkeys(8,rect)
for i,j in cells:keys.update(demkeys(10,(i*32-.2,j*32-.2,32.4,32.4)))
def file(k):return tiles/('%d-%d-%d.png'%k)
def fetch(k):
    f=file(k)
    if f.exists() or f.with_suffix('.sea').exists():return
    url='https://cyberjapandata.gsi.go.jp/xyz/dem_png/%d/%d/%d.png'%k
    for attempt in range(4):
        try:
            with urllib.request.urlopen(url,timeout=16) as resp: data=resp.read()
            im=Image.open(io.BytesIO(data));im.verify()
            f.write_bytes(data);return
        except urllib.error.HTTPError as e:
            if e.code in (404,410):f.with_suffix('.sea').touch();return
            if attempt==3:raise
        except OSError:
            if attempt==3:raise
        time.sleep(1+attempt)
if 'fetch' in sys.argv:
    with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:list(pool.map(fetch,sorted(keys)))
missing=[k for k in keys if not file(k).is_file() and not file(k).with_suffix('.sea').is_file()]
if missing:raise RuntimeError('缺少高程瓦片，使用 fetch 下载 '+str(len(missing)))
print('DEM sources',len(keys),'map tiles',len(cells),flush=True)
polys=[]
def geometry(f,value):
    g=f['geometry'];parts=g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]
    for poly in parts:
        p=np.asarray(poly[0])
        if not (128.0<p[0,0]<142 and 29.5<p[0,1]<38.0):continue
        rings=[]
        for ring in poly:
            arr=np.asarray(ring);xx,yy=grid(arr[:,0],arr[:,1]);rings.append(np.column_stack((xx,yy)))
        bounds=rings[0];polys.append((bounds.min(axis=0),bounds.max(axis=0),rings,value))
for f in json.loads((cache/'prefectures.geojson').read_text(encoding='utf8'))['features']:geometry(f,int(f['properties']['id']))
for f in json.loads((cache/'lakes.geojson').read_text(encoding='utf8'))['features']:geometry(f,250)
@lru_cache(maxsize=64)
def elevation_tile(z,i,j):
    f=file((z,i,j))
    if not f.is_file():return None
    rgb=np.asarray(Image.open(f).convert('RGB'),dtype='int32');n=rgb[:,:,0]*65536+rgb[:,:,1]*256+rgb[:,:,2]
    return np.where(n==8388608,0,np.where(n>=8388608,n-16777216,n)*.01).astype('float32')
def heightmap(lon,lat,z):
    xx,yy=merc(lon,lat,z);xx=np.asarray(xx*256,dtype='int32');yy=np.asarray(yy*256,dtype='int32');res=np.zeros(xx.shape,dtype='float32')
    for i in range(xx.min()//256,xx.max()//256+1):
        for j in range(yy.min()//256,yy.max()//256+1):
            im=elevation_tile(z,i,j)
            if im is not None:
                use=(xx//256==i)&(yy//256==j);res[use]=im[yy[use]%256,xx[use]%256]
    return res
old=Image.open(root/'assets/map/overview.webp').convert('RGBA')
def raster(x,y,w,h,unit,detail):
    W,H=round(w*unit),round(h*unit);mask=Image.new('L',(W,H));pen=ImageDraw.Draw(mask)
    for lo,hi,rings,value in polys:
        if hi[0]<x or hi[1]<y or lo[0]>x+w or lo[1]>y+h:continue
        for k,ring in enumerate(rings):
            pts=np.rint((ring-[x,y])*unit).astype('int32');pen.polygon([tuple(p) for p in pts.tolist()],fill=value if k==0 else 0)
    ids=np.asarray(mask);Y,X=np.mgrid[:H,:W];gx=x+(X+.5)/unit;gy=y+(Y+.5)/unit;lon,lat=geo(gx,gy)
    elev=heightmap(lon,lat,10 if detail else 8)
    dy,dx=np.gradient(elev,1000/unit);light=np.clip((.57*dx+.82*dy)*1.18,-.34,.30)
    levels=[0,55,180,450,900,1500,2400]
    colours=np.array([[226,217,179],[204,204,159],[177,188,142],[146,170,124],[116,146,117],[141,157,131],[166,160,145]])
    rgb=np.stack([np.interp(elev,levels,colours[:,v]) for v in range(3)],axis=-1)
    rgb+=light[:,:,None]*96;rgb[(np.mod(elev+4,200)<8)&(elev>150)]*=.95
    edge=(np.asarray(mask.filter(ImageFilter.MaxFilter(3)))!=np.asarray(mask.filter(ImageFilter.MinFilter(3))))&(ids>0)
    rgb[edge]=rgb[edge]*.83+[16,18,15];rgb[ids==250]=[133,177,179]
    im=Image.fromarray(np.dstack((np.uint8(np.clip(rgb,0,255)),np.uint8((ids!=0)*255))))
    # 东部沿用已有 N03 实测海岸及精细地形，外围渐变接入同一公里网格。
    if x<80 and x+w>-80 and y<32 and y+h>-48:
        layer=old.transform((W,H),Image.Transform.AFFINE,(2/unit,0,(x+115)*2,0,2/unit,(y+94)*2),Image.Resampling.BILINEAR)
        if detail:
            for j in range(max(-3,math.floor(y/16)),min(1,math.floor((y+h)/16))+1):
                for i in range(max(-5,math.floor(x/16)),min(4,math.floor((x+w)/16))+1):
                    tile=Image.open(root/f'assets/map/{i}_{j}.webp')
                    patch=tile.crop((1,1,385,385)).resize((round(16*unit),round(16*unit)),Image.Resampling.LANCZOS)
                    layer.paste(patch,(round((16*i-x)*unit),round((16*j-y)*unit)))
        weight=np.clip(np.minimum.reduce([gx+80,80-gx,gy+48,32-gy])/5,0,1)
        im=Image.composite(layer,im,Image.fromarray(np.uint8(weight*255)))
    return im
overview=raster(*rect,.80,False)
overview.save(out/'overview.webp',quality=82,method=4)
# 直接存储海陆透明度连续段，首屏不需要从显卡读回总览的像素。
alpha=np.asarray(overview.getchannel('A')).ravel()
edges=np.r_[0,np.flatnonzero(alpha[:-1]!=alpha[1:])+1,alpha.size]
water=bytearray(struct.pack('<HH',*overview.size))
for start,end in zip(edges,edges[1:]):
    for offset in range(start,end,65535):
        water.extend(struct.pack('<HB',min(end-offset,65535),int(alpha[start])))
(out/'water.rle').write_bytes(water)
for i,j in sorted(cells):
    # 在共同的相邻地面上先计算坡向，再裁出边缘像素，让分块两侧使用相同的高程差分。
    im=raster(i*32-3/12,j*32-3/12,32+6/12,32+6/12,12,True).crop((2,2,388,388))
    im.save(out/f'{i}_{j}.webp',quality=84,method=3)
data='// 由 scripts/corridor-map.py 生成，图幅单位为公里。\nexport const mapRect='+json.dumps(rect)+';\n'
data+="export const tileIds=new Set('"+' '.join(f'{i}_{j}' for i,j in sorted(cells))+"'.split(' '));\n"
(root/'map-index.js').write_text(data,encoding='utf8')
print('overview',rect,'tiles',len(cells),'bytes',sum(f.stat().st_size for f in out.glob('*.webp')))
