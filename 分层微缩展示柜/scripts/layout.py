from functools import lru_cache
from pathlib import Path
import json
import math
from PIL import Image, ImageDraw, ImageFont

root = Path(__file__).resolve().parents[1]
places = json.loads((root / "src" / "places.json").read_text(encoding="utf-8"))
W, H, S = 1720, 1616, 1.4
im = Image.new("RGB", (round(W*S), round(H*S)), "#15252f")
d = ImageDraw.Draw(im)

@lru_cache(None)
def font(size, bold=False, mono=False):
    file = "consolab.ttf" if mono else "msyhbd.ttc" if bold else "msyh.ttc"
    return ImageFont.truetype("C:/Windows/Fonts/" + file, round(size*S))

def pt(p):
    return tuple(round(a*S) for a in p)
def text(x,y,v,size,color,anchor="lm",bold=False,mono=False):
    d.text(pt((x,y)), v, font=font(size,bold,mono),fill=color,anchor=anchor)
def rect(box,color,outline=None,r=0):
    d.rounded_rectangle(pt(box),radius=round(r*S),fill=color,outline=outline,width=max(1,round(S)))
def line(pts,color,width=1):
    d.line([pt(p) for p in pts],fill=color,width=max(1,round(width*S)),joint="curve")
def circ(x,y,r,color,border=None):
    d.ellipse(pt((x-r,y-r,x+r,y+r)),fill=color,outline=border,width=max(1,round(S)))
gold,green,blue="#ecc689","#99ceba","#a0c6e5"
colors=[gold,green,blue]
text(45,47,"穿越时空的钟楼",35,"#f9ebd6",bold=True)
text(363,51,"三层展柜导览",23,gold)
text(W-45,51,"点位编号与离线展柜「三层拆解」一致",16,"#c0c8bf","rm")
line([(44,85),(W-44,85)],"#637067")
levels=[("G","长安灯市","前唐坊  ·  后秦汉街  ·  城墙上元灯会  ·  护城河外岸了解三秦"),
        ("B1","秦韵游廊","秦腔与海棠汤  ·  手艺作坊  ·  汉唐换装"),
        ("B2","钟楼站","两横一纵同层错峰  ·  站厅日常")]
for lev,(code,title,sub) in enumerate(levels):
    top=100+lev*493; hue=colors[lev]
    rect((34,top,W-34,top+478),"#1b2e37","#40525a",10)
    text(56,top+30,code,18,hue,bold=True,mono=True)
    text(106,top+29,title,25,"#f4e9d6",bold=True)
    text(273,top+30,sub,15,"#b7c5bd")
    rect((56,top+60,770,top+453),"#283c40","#65736c",5)
    def xy(x,z):
        return 68+(x+29.4)*11.72, top+66+(z+18.9)*9.95
    def area(x,z,w,h,c,bd=None):
        rect((*xy(x-w*.5,z-h*.5),*xy(x+w*.5,z+h*.5)),c,bd)
    def route(points,color,width):
        line([xy(*p) for p in points],color,width)
    if lev==0:
        area(0,0,58.8,37.8,"#4b554e")
        area(-1.52,-14.865,55.75,3.37,"#326864");area(23.15,1.99,6.4,33.82,"#326864")
        route([(-28,-11.65),(17.4,-11.65),(17.4,17.6)],"#aa9c83",10)
        route([(-27,-9.4),(15.4,-9.4),(15.4,17)],"#819a74",9)
        route([(-26,-17.8),(28,-17.8),(28,17)],"#9b8663",3)
        route([(-26.7,-14.9),(19.6,-14.9),(20.9,-14.45),(22.3,-13.1),(23.15,-10.3),(23.15,16.9)],"#81bdb0",2)
        for i in range(5):
            route([(-27+i*.7,-1-i*.66),(-25.1+i*.62,-4.0-i*.62),(-21+i*.47,-5.6-i*.47),(-17.2+i*.21,-4.0-i*.33)],["#778176","#7b8577","#838977","#8e917e","#a39c88"][i],2)
        for x,z,w,h in [(0,0,8.52,8.52),(-6.62,2.85,2.88,1.78),(8.38,4.36,5.6,3.2),(13.12,2.16,2.7,2.7),(-22,11,5.6,3),(-8.7,6.65,4.3,2.12),(-7.9,-6.78,4.4,2.5),(4.42,-6.79,4.5,2.52),(-24.2,4.88,4.55,3.0),(-4.4,9.3,2.5,2.5)]:
            area(x,z,w,h,"#846d58","#b49870")
        route([(18.6,8.55),(27.6,8.55)],"#e6c38d",7)
    elif lev==1:
        area(0,0,58.8,37.8,"#5d564c")
        for x,z,w,h in [(-20.4,-8.98,8,5.5),(-10,-10.65,8,5.5),(.3,-10.85,8.2,5.5),(10.7,-10.57,8.1,5.5),(21,-8.92,8.1,5.5),(-20.6,9,9,5.5),(21,10.4,9,5.5),(-9.64,11.28,7.5,5.4),(.3,12.1,6.8,5.7),(8.8,11.8,5.6,4.6),(-4.6,3.4,10.6,2.3),(-.03,-2.02,27.3,1.6)]:
            area(x,z,w,h,"#796551","#ac9979")
        route([(-26.48,-5.32),(26.48,-5.32),(26.48,16.62),(-26.48,16.62),(-26.48,-5.32)],"#9ca884",4)
    else:
        area(0,0,58.8,37.8,"#4b5b5e")
        for x,z,w,h in [(-18.7,15.3,15.8,5.4),(11.9,15.53,14.3,5.4),(-15,-12.4,19.3,8.6),(15.8,-11.9,22.5,8.5)]:area(x,z,w,h,"#66736f","#939e88")
        for z,sg,col in [(11.3,1,"#cf966c"),(-2.84,-1,"#86ae9c")]:
            route([(-29.4,z),(29.4,z)],col,5)
            for x in [-23,-7,17,24]:route([(x-sg*.9,z-.39),(x,z),(x-sg*.9,z+.39)],col,3)
        route([(1.43,-18.9),(1.43,18.9)],blue,5)
        for z in [-13,3,16]:route([(.97,z-.71),(1.43,z),(1.89,z-.71)],blue,3)
    rows=[(i+1,q) for i,q in enumerate(places) if q["level"]==lev]
    positions=[]
    for n,q in rows:
        x,_,z=q["point"];ax,ay=xy(x,z);chosen=None
        for shell in range(18):
            for k in range(max(1,shell*8)):
                a=k*math.tau/max(1,shell*8)+n*2.4;px=ax+shell*7.5*math.cos(a);py=ay+shell*7.5*math.sin(a)
                if not (68<=px<=758 and top+71<=py<=top+443):continue
                if all(math.hypot(px-b,py-c)>23 for _,_,b,c,_,_ in positions):
                    chosen=(px,py);break
            if chosen:break
        if chosen is None: raise ValueError(f"点位无法排开 {n}")
        positions.append((n,q,*chosen,ax,ay))
    for n,q,px,py,ax,ay in positions:
        if math.hypot(px-ax,py-ay)>10:line([(px,py),(ax,ay)],hue,1);circ(ax,ay,1.8,hue)
    for n,q,px,py,_,_ in positions:
        circ(px,py,10.6,"#233842",hue);text(px,py,f"{n:02d}",11.6,hue,"mm",True,True)
    text(797,top+72,"展签索引",17,hue,bold=True);line([(797,top+92),(W-66,top+92)],"#52635f")
    cols=3 if lev<2 else 2
    nr=math.ceil(len(rows)/cols);step=min(26,(354/max(1,nr-1)))
    for seq,(n,q) in enumerate(rows):
        col,r=divmod(seq,nr);xx=797+col*(854/cols);yy=top+113+r*step
        rect((xx,yy-8,xx+30,yy+9),"#2c4249",None,3)
        text(xx+15,yy,f"{n:02d}",12,hue,"mm",True,True)
        text(xx+40,yy,q["name"],14,"#ece5d4")
text(45,H-21,"城墙电梯连接三层  ·  地铁下车 → 旅游层换装 → 古廊登城",16,"#c3c4ad")
text(W-46,H-21,"模型前沿在图下方",15,"#acb7ad","rm")
out=root/"docs"/"clocktower-three-level-layout.png"
out.parent.mkdir(exist_ok=True)
im.save(out,optimize=True)
print(f"{out}  {len(places)} 个点位  {im.width} × {im.height}")
