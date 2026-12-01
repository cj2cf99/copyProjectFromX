"""将离线展柜的原始同机位截图排成对照图。参数是要交付的轮次。"""
from pathlib import Path
import sys
from PIL import Image, ImageDraw, ImageFont

root=Path(__file__).resolve().parents[1]/"verification"/"展陈整改"
current=root/sys.argv[1]
font=ImageFont.truetype("C:/Windows/Fonts/msyh.ttc",18)
def sheet(name,rows,w=530):
    h=round(w*560/800)
    out=Image.new("RGB",(len(rows[0])*w,len(rows)*(h+34)),"#18252b")
    draw=ImageDraw.Draw(out)
    for r,row in enumerate(rows):
        for k,(stage,file,caption) in enumerate(row):
            with Image.open(stage/(file+".webp")) as src:
                frame=src.resize((w,h),Image.Resampling.LANCZOS)
            x=k*w;y=r*(h+34)
            draw.text((x+11,y+4),caption,font=font,fill="#f2dec0")
            out.paste(frame,(x,y+34))
    out.save(root/(name+".webp"),quality=93,method=6)

before=root/"基线"
sheet("食街同机位", [[(before,"67-摊后纵看","原版 · 从锅盔炉一端纵看"),(current,"67-摊后纵看","修订 · 相同机位、夜色与时刻")]])
sheet("食物与秦俑实景",[
    [(current,"68-展签近看","68  肉夹馍"),(current,"69-展签近看","69  凉皮"),(current,"71-展签近看","71  羊肉泡馍")],
    [(current,"52-展签近看","52  躬身拱手俑"),(current,"52-按剑俑","52  按剑俑"),(current,"52-执戟俑","52  执戟俑")],
],375)
landmarks=["01-斗栱与飞檐","13-大明宫","14-砖塔券洞","25-华山","30-东城门","35-洒金桥","51-海棠汤"]
sheet("七处地标同机位",[[(stage,item,item+" · "+title) for stage,title in [(before,"原版"),(current,"修订")]] for item in landmarks],450)
