"""把三张秦俑照片按下颌、嘴、鼻、眼和额头逐行配准到头模。参数是原照目录。"""
from pathlib import Path
import sys
from PIL import Image, ImageChops, ImageFilter, ImageOps, ImageEnhance

root=Path(__file__).resolve().parents[1]
sources=Path(sys.argv[1])
out=root/"src/art"
# 原照裁框归一化。其余标记以裁框缩放至 240×240 后的像素计，顺序从头顶向下。
faces=[
    ("head",(.24,.13,.88,.53),[(108,14),(109,51),(109,88),(112,106),(117,137),(117,158),(112,200)],71),
    ("guard",(.375,.186,.595,.654),[(111,11),(112,55),(110,91),(109,105),(110,140),(111,161),(111,203)],89),
    ("general",(.43,.035,.71,.214),[(120,8),(127,34),(129,64),(132,84),(138,116),(143,145),(137,180)],82),
]
def cropped(name,box):
    with Image.open(sources/(name+".jpg")) as raw:
        im=ImageOps.exif_transpose(raw).convert("RGB")
    return im.crop(tuple(round(value*(im.height if i%2 else im.width)) for i,value in enumerate(box)))

def clay(im):
    gray=ImageOps.grayscale(im)
    # 避免把展厅聚光灯的方向烙进三维模型，保留照片上眼睑、须眉及陶表刻痕。
    broad=gray.filter(ImageFilter.GaussianBlur(17))
    relief=ImageChops.subtract(gray,broad,1,128)
    tone=Image.blend(ImageOps.autocontrast(gray,cutoff=1),relief,.57)
    return ImageOps.colorize(tone,black="#594f47",white="#cfbe9e")
for name,box,marks,radius in faces:
    im=cropped(name,box)
    sw,sh=im.width/240,im.height/240
    target=[0,.20,.37,.445,.603,.732,1]
    mesh=[]
    for i in range(len(target)-1):
        (x0,y0),(x1,y1)=marks[i:i+2]
        rect=(0,round(target[i]*384),384,round(target[i+1]*384))
        mesh.append((rect,((x0-radius)*sw,y0*sh,(x1-radius)*sw,y1*sh,(x1+radius)*sw,y1*sh,(x0+radius)*sw,y0*sh)))
    face=im.transform((384,384),Image.Transform.MESH,mesh,Image.Resampling.BICUBIC)
    face=clay(face)
    if name=="guard":
        face=ImageEnhance.Contrast(face).enhance(1.55)
    face.save(out/("qin-"+name+"-photo.webp"),quality=92,method=6)
armor=cropped("archer",(.13,.04,.71,.33)).resize((480,320),Image.Resampling.LANCZOS)
armor=ImageEnhance.Color(armor).enhance(.38)
armor=ImageEnhance.Contrast(armor).enhance(.76)
armor.save(out/"qin-armor-photo.webp",quality=91,method=6)
upper=Image.new("RGB",(640,320))
for i,box in enumerate([(.364,.490,.655,.597),(.747,.590,.901,.746)]):
    detail=cropped("head",box).resize((320,320),Image.Resampling.LANCZOS)
    upper.paste(clay(detail),(320*i,0))
upper.save(out/"qin-upper-photo.webp",quality=92,method=6)
# 每一高度单独选取胸甲的可见宽度，斜肩处也只采样陶俑，避开展柜背景。
im=ImageOps.exif_transpose(Image.open(sources/"head.jpg")).convert("RGB")
rows=[(237,131,238),(274,110,245),(299,84,264),(333,84,254),(382,83,252),(437,88,254),(488,86,253)]
mesh=[]
for i,((y,l,r),(yy,ll,rr)) in enumerate(zip(rows,rows[1:])):
    y0=round((y-237)*512/251);y1=round((yy-237)*512/251)
    coords=(l,y,ll,yy,rr,yy,r,y)
    mesh.append(((0,y0,512,y1),tuple(v*(im.width/359 if k%2==0 else im.height/500) for k,v in enumerate(coords))))
bib=im.transform((512,512),Image.Transform.MESH,mesh,Image.Resampling.BICUBIC)
clay(bib).save(out/"qin-breastplate-photo.webp",quality=92,method=6)
