"""从馆藏印本取四小段浪沫。按墨色与纸白抠出细钩，制成透明的局部纸片。"""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

root=Path(__file__).resolve().parents[1]
im=Image.open(root/'assets/hokusai-JP1847.jpg').convert('RGB').resize((980,658),Image.Resampling.LANCZOS)
parts=[
    ([(63,85),(91,54),(120,40),(147,29),(177,25),(199,27),(205,38),(182,47),(173,65),(161,75),(146,77),(130,98),(115,104),(102,99),(87,95)],(62,22,208,108)),
    ([(143,65),(157,42),(174,28),(197,25),(221,34),(237,47),(247,58),(249,81),(237,93),(219,84),(205,81),(195,70),(181,68),(168,79),(153,78)],(141,23,250,95)),
    ([(201,56),(225,54),(243,69),(250,78),(267,80),(283,90),(292,106),(294,124),(281,140),(258,146),(247,136),(233,135),(224,121),(213,119),(205,108),(211,97),(204,87)],(198,51,297,149)),
    ([(119,213),(135,190),(159,179),(178,180),(193,189),(209,209),(219,229),(225,243),(210,245),(198,225),(189,222),(179,231),(167,220),(150,231),(144,224),(132,232)],(116,176,227,247))]
atlas=Image.new('RGBA',(1024,570))
for i,(poly,bounds) in enumerate(parts):
    mask=Image.new('L',im.size);ImageDraw.Draw(mask).polygon([(x*2,y*2) for x,y in poly],fill=255)
    crop=tuple(v*2 for v in bounds);rgb=np.asarray(im.crop(crop),dtype=float)
    r,g,b=rgb[:,:,0],rgb[:,:,1],rgb[:,:,2]
    # 旧印纸底偏黄。浪沫的纸白、蓝灰轮廓与深色印墨保留原来的枝杈。
    pale=np.clip((18-(r-g))/10,0,1)*np.clip((37-(r-b))/17,0,1)
    ink=np.clip((177-r)/63,0,1)*np.clip((b-r+26)/30,0,1)
    alpha=np.maximum(pale,ink)*np.asarray(mask.crop(crop).filter(ImageFilter.GaussianBlur(.7)))/255
    yy,xx=np.mgrid[0:alpha.shape[0],0:alpha.shape[1]]
    fade=np.minimum.reduce([xx/9,(alpha.shape[1]-1-xx)/9,yy/5,(alpha.shape[0]-1-yy)/12])
    alpha*=np.clip(fade,0,1)
    cut=Image.fromarray(np.dstack([rgb.astype('uint8'),np.uint8(alpha*255)]))
    cut.thumbnail((254,186),Image.Resampling.LANCZOS)
    atlas.paste(cut,(256*i+(256-cut.width)//2,(190-cut.height)//2))
# 浪壁内部的一小块深蓝水纹及前景浅浪，不包含天空、题签、富士山或船。
for idx,(bounds,poly) in enumerate([
    ((6,26,232,209),[(8,127),(37,117),(71,91),(106,61),(152,36),(181,28),(200,32),(207,44),(213,66),(225,86),(205,101),(193,137),(198,165),(208,193),(184,185),(153,184),(128,200),(90,209),(80,192),(63,177),(39,170),(22,149)]),
    ((94,176,244,280),[(96,223),(125,207),(148,190),(167,181),(179,185),(195,204),(211,222),(238,246),(243,267),(224,260),(212,247),(195,239),(178,237),(164,251),(144,273),(120,278),(103,250)])]):
    box=tuple(v*2 for v in bounds);cut=im.crop(box).convert('RGBA');mask=Image.new('L',im.size)
    ImageDraw.Draw(mask).polygon([(x*2,y*2) for x,y in poly],fill=255)
    cut.putalpha(mask.crop(box).filter(ImageFilter.GaussianBlur(4)))
    cut=cut.resize((480,356),Image.Resampling.LANCZOS)
    if idx==0:
        # 浪壁下缘与现场绘制的水色衔接。印本前景相邻的浪不进入这一道浪的浪脚。
        yy,xx=np.mgrid[0:356,0:480]
        lower=np.clip((322-yy+22*np.sin(xx/48))/102,0,1)
        side=np.clip((xx+8)/87,0,1)
        fade=lower*lower*(3-2*lower)*side*side*(3-2*side)
        cut.putalpha(Image.fromarray(np.uint8(np.asarray(cut.getchannel('A'))*fade)))
    atlas.paste(cut,(idx*512+16,201))
atlas.save(root/'assets'/'crest-ink.webp',lossless=True,method=5)
