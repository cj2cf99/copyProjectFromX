"""从国土数值信息 N02 提取贯通三条新干线的主干，接入观光支线和水路。"""
import heapq
import json
import math
import subprocess
import sys
import zipfile
from collections import defaultdict
from pathlib import Path
from PIL import Image, ImageDraw

root = Path(__file__).resolve().parents[1]
cache = Path(sys.argv[1])
stops = json.loads(subprocess.check_output(['node', '--input-type=module', '-e',
    "import {westernStops} from './western-stops.js';console.log(JSON.stringify(westernStops))"], cwd=root))
poi = {s['id']:s['ll'] for s in stops}
def km(a,b):
    return math.hypot((a[0]-b[0])*90.7,(a[1]-b[1])*111.1)

with zipfile.ZipFile(cache/'rail-25.zip') as z:
    features=json.loads(z.read(next(n for n in z.namelist() if n.endswith('RailroadSection.geojson'))))['features']
graph=defaultdict(dict)
ends=set()
def join(a,b):
    graph[a][b]=graph[b][a]=km(a,b)
for f in features:
    if f['properties']['N02_003'] not in ('東海道新幹線','山陽新幹線','九州新幹線'): continue
    pts=[tuple(ll[:2]) for ll in f['geometry']['coordinates']]
    ends.update((pts[0],pts[-1]))
    for a,b in zip(pts,pts[1:]): join(a,b)
for i,a in enumerate(sorted(ends)):
    for b in sorted(ends)[i+1:]:
        if km(a,b)<.65: join(a,b)
a=min(ends,key=lambda ll:km(ll,(139.767,35.682)))
b=min(ends,key=lambda ll:km(ll,(130.5426,31.5836)))
queue=[(0,a)]; distances={a:0}; parent={}
while queue:
    cost,node=heapq.heappop(queue)
    if node==b: break
    if cost!=distances[node]: continue
    for nxt,weight in graph[node].items():
        new=cost+weight
        if new<distances.get(nxt,math.inf):
            distances[nxt]=new;parent[nxt]=node;heapq.heappush(queue,(new,nxt))
track=[b]
while track[-1]!=a: track.append(parent[track[-1]])
track.reverse()
def simplify(line):
    if len(line)<3:return line
    a,b=line[0],line[-1];dx=(b[0]-a[0])*90.7;dy=(b[1]-a[1])*111.1
    def distance(pt):
        x=(pt[0]-a[0])*90.7;y=(pt[1]-a[1])*111.1;t=max(0,min(1,(dx*x+dy*y)/(dx*dx+dy*dy or 1)))
        return math.hypot(x-t*dx,y-t*dy)
    i=max(range(1,len(line)-1),key=lambda i:distance(line[i]))
    if distance(line[i])<.18:return [a,b]
    return simplify(line[:i+1])[:-1]+simplify(line[i:])
def nearest(ll):return min(range(len(track)),key=lambda i:km(ll,track[i]))
line=[[1.625,138.856,35.082]];visits={};passages=[]
def to(ll):
    prev=line[-1];length=km(prev[1:],ll)
    if length>.002:line.append([round(prev[0]+length*.01,7),round(ll[0],5),round(ll[1],5)])
    return line[-1][0]
def stop(key,arrival=None):
    visits[key]=to(arrival or poi[key])
def path(*points):
    for pt in points:
        if isinstance(pt,str):stop(pt)
        else:to(pt)
def crossing(kind,label,points):
    begin=line[-1][0];path(*points);passages.append([begin,line[-1][0],kind,label])
cursor=nearest((138.887,35.136))
path((138.859,35.100),(138.866,35.119),track[cursor])
def rail(place):
    global cursor
    j=nearest(place)
    section=track[cursor:j+1] if j>=cursor else list(reversed(track[j:cursor+1]))
    path(*simplify(section));cursor=j
def back(place):
    global cursor
    cursor=nearest(place);to(track[cursor])
rail((137.417,34.721));path((137.417,34.740),(137.442,34.747));stop('imou',(137.444,34.751));back((137.382,34.762))
rail((136.883,35.160));path((136.891,35.157),'osu',(136.901,35.172));stop('nagoya',(136.898,35.182));back((136.865,35.184))
rail((136.694,35.302));path((136.684,35.351),(136.729,35.395),'yanagase',(136.767,35.427),'ukai',(136.755,35.417),(136.696,35.384),(136.605,35.362),(136.551,35.303));stop('yoro',(136.540,35.284));back((136.533,35.366))
rail((136.283,35.312));path((136.261,35.287));stop('hikone',(136.254,35.274));back((136.241,35.245))
rail((136.106,35.138));path('lacollina');back((136.086,35.123))
rail((135.950,34.991));path((135.924,34.981),(135.912,34.978),(135.897,34.982),(135.884,34.996),'otsu',(135.857,35.003));back((135.834,34.994))
rail((135.774,34.978));path((135.773,34.989));stop('kiyomizu',(135.779,34.994));path((135.768,35.002),'nishiki',(135.727,35.011),(135.682,35.014));stop('arashiyama',(135.674,35.016));path((135.682,35.008),(135.703,34.982));back((135.705,34.951))
rail((135.590,34.836));path((135.551,34.832),(135.489,34.834));stop('minoh',(135.477,34.854));path((135.489,34.828),(135.495,34.785),(135.515,34.728));stop('osakacastle',(135.528,34.683));path((135.516,34.669),'dotonbori',(135.486,34.700));back((135.481,34.734))
rail((135.228,34.716));path((135.240,34.731),(135.227,34.749),'maya',(135.221,34.741),(135.217,34.709),(135.195,34.691),'harborland');back((135.158,34.681))
rail((134.690,34.827));stop('himeji',(134.693,34.835));back((134.669,34.830))
rail((133.921,34.666));path('korakuen');back((133.913,34.663))
rail((133.776,34.619));path('kurashiki',(133.796,34.553),(133.800,34.504),'kojima',(133.782,34.506),(133.751,34.554),(133.692,34.576));back((133.677,34.563))
rail((133.204,34.430));stop('onomichi',(133.197,34.411));back((133.170,34.425))
rail((132.476,34.398));path('okonomimura');back((132.449,34.405))
rail((132.386,34.398));path((132.361,34.372),(132.319,34.347),(132.303,34.313))
pier=(132.3050,34.3112);island=(132.3222,34.3021)
to(pier);crossing('ship','宫岛口 → 宫岛',[(132.313,34.306),island]);stop('itsukushima',island)
crossing('ship','宫岛 → 宫岛口',[(132.314,34.306),pier]);path((132.299,34.313),(132.292,34.305),(132.280,34.299),(132.263,34.288),(132.244,34.278));back((132.214,34.235))
rail((132.157,34.161));stop('kintai',(132.178,34.166));back((132.137,34.156))
rail((131.395,34.09));path((131.368,34.151),(131.306,34.203),'akiyoshi',(131.254,34.187),(131.210,34.138));back((131.204,34.061))
rail((130.950,34.006));path((130.944,33.983),'karato');to((130.944,33.9566))
crossing('plane','关门海峡 · 下关 → 门司港',[(130.951,33.952),(130.960,33.9466)]);path('mojiko',(130.961,33.935),(130.953,33.924),(130.949,33.914),(130.939,33.908),(130.931,33.897),(130.927,33.888),(130.914,33.885));back((130.883,33.886))
rail((130.420,33.591));path('nakasu');back((130.424,33.580))
rail((130.491,33.372));path('tosu',(130.494,33.388),(130.462,33.384));stop('mitarai',(130.45786,33.37633));path((130.437,33.359),(130.399,33.338),'yoshinogari',(130.431,33.333),(130.466,33.350));back((130.493,33.365))
rail((130.501,33.319));path((130.526,33.308),(130.552,33.304),'kora',(130.549,33.284));back((130.494,33.268))
rail((130.688,32.800));stop('kumamotojo',(130.706,32.803));path((130.720,32.793),'suizenji',(130.723,32.777));back((130.678,32.771))
rail((130.630,32.518));path((130.609,32.510),(130.582,32.509),'yatsushiro',(130.588,32.506));back((130.625,32.484))
rail((130.357,32.089));path('izumi');back((130.340,32.066))
rail(track[-1]);path((130.554,31.596),(130.564,31.600));ferry=(130.5665,31.5986);lava=(130.6002,31.5931)
to(ferry);crossing('ship','鹿儿岛港 → 樱岛港',[(130.580,31.598),(130.595,31.594),lava]);stop('sakurajima',lava)
crossing('ship','樱岛港 → 鹿儿岛港',[(130.586,31.598),ferry]);path((130.560,31.596),'tenmonkan',(130.5506,31.5866),(130.5426,31.5836))

# 在行程中找相邻都府县的实际交界，以该处作为电视换地区的时间锚。
attrs=json.loads((cache/'prefectures.geojson').read_text(encoding='utf8'))['features']
density=430
img=Image.new('L',(int(11*density),int(5.9*density)));pen=ImageDraw.Draw(img)
def pix(pt):return (round((pt[0]-129.4)*density),round((36.6-pt[1])*density))
for f in attrs:
    geom=f['geometry']; polys=geom['coordinates'] if geom['type']=='MultiPolygon' else [geom['coordinates']]
    for poly in polys:
        if not (129<poly[0][0][0]<142 and 30<poly[0][0][1]<38):continue
        for i,r in enumerate(poly):pen.polygon([pix(q) for q in r],fill=f['properties']['id'] if i==0 else 0)
codes=dict(zip(('aichi','gifu','shiga','kyoto','osaka','hyogo','okayama','hiroshima','yamaguchi','fukuoka','saga','kumamoto','kagoshima'),(23,21,25,26,27,28,33,34,35,40,41,43,46)))
boundaries={};prev='shizuoka';start=1.625
for s in sorted(stops,key=lambda s:visits[s['id']]):
    end=visits[s['id']];r=s['region']
    if r!=prev:
        crossing_at=None
        for aa,bb in zip(line,line[1:]):
            if bb[0]<start or aa[0]>end:continue
            count=max(1,math.ceil(km(aa[1:],bb[1:])/.22))
            for n in range(count+1):
                t=n/count;p=aa[0]+t*(bb[0]-aa[0])
                ll=[aa[k]+t*(bb[k]-aa[k]) for k in (1,2)]
                if start<=p<=end and img.getpixel(pix(ll))==codes[r]:
                    crossing_at=p;break
            if crossing_at is not None:break
        if crossing_at is None:raise ValueError('行政区交界 '+r)
        if prev=='yamaguchi' and r=='fukuoka':
            flight=next(v for v in passages if v[2]=='plane');crossing_at=(flight[0]+flight[1])/2
        boundaries[s['id']]=round(crossing_at,7)
    prev=r;start=end
def dump(v):return json.dumps(v,ensure_ascii=False,separators=(',',':'))
out='// 由 scripts/corridor-route.py 从 N02 铁路及观光支线生成。\n'
for name,data in [('extension',line),('visitAt',visits),('borderAt',boundaries),('passages',passages),('railway',simplify(track))]:
    out+='export const '+name+'='+dump(data)+';\n'
(root/'corridor-route.js').write_text(out,encoding='utf8')
print('rail km',round(distances[b]),'track points',len(track),'route points',len(line),'west stops',len(visits),'crossings',len(passages),'boundaries',len(boundaries))
