"""从三张实物照片提取离线贴图，并从原有服饰图集中裁出工坊纸偶。"""
import argparse
import math
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parents[1]
ART = ROOT / 'src' / 'art'
LANCZOS = Image.Resampling.LANCZOS

def shadow_players(folder):
    # 标点按照原图等比缩至 310 像素宽标定，给关节留一小段皮片压接。
    figures = [
        ('official', [(174,253),(202,267),(240,284),(309,297),(309,403),(179,410),(181,345),(171,281)]),
        ('lady', [(0,202),(92,202),(130,189),(135,202),(116,226),(96,250),(79,283),(56,321),(0,324)]),
    ]
    sheet = Image.new('RGBA', (4*500, 900))
    for i, (name, arm) in enumerate(figures):
        original = ImageOps.exif_transpose(Image.open(folder/(name+'.jpg'))).convert('RGB')
        w, h = original.size
        im = original.resize((round(880*w/h),880),LANCZOS)
        gray = im.convert('L')
        paper = gray.resize((72,110)).filter(ImageFilter.MaxFilter(13)).filter(ImageFilter.GaussianBlur(2)).resize(im.size,Image.Resampling.BILINEAR)
        out = Image.new('RGBA',im.size)
        pigments=[]
        raw=im.tobytes()
        for r,g,b,v,bg in zip(raw[::3],raw[1::3],raw[2::3],gray.tobytes(),paper.tobytes()):
            dark=max(0,(bg-v)/max(1,bg))
            alpha=max(0,min(1,(dark-.115)/.69))
            # 保留透光皮革里的原色，剔去米色背景及其织纹。
            pigments.append((min(137,int(r*.82+26)),min(94,int(g*.67+16)),min(64,int(b*.65+10)),round(255*alpha)))
        out.putdata(pigments)
        scale=im.width/310
        mask=Image.new('L',im.size);d=ImageDraw.Draw(mask)
        d.polygon([(round(x*scale),round(y*scale)) for x,y in arm],fill=255)
        arm_img=Image.new('RGBA',im.size);arm_img.paste(out,(0,0),mask)
        body=out.copy();body.paste((0,0,0,0),(0,0,*im.size),mask)
        for j,piece in enumerate((body,arm_img)):
            # 两个角色各占两格，身体和手臂使用同一坐标原点。
            piece.thumbnail((486,880),LANCZOS)
            sheet.paste(piece,((2*i+j)*500+(500-piece.width)//2,(900-piece.height)//2))
    sheet.save(ART/'shadow-players.webp',quality=89,method=6)

def bottle_label(folder):
    img=ImageOps.exif_transpose(Image.open(folder/'soda.jpg')).convert('RGB')
    ref=img.resize((756,1008),LANCZOS)
    # 每行的玻璃外轮廓用原照的瓶肩、瓶腹和液面标定。
    outline=[(140,40),(172,44),(200,49),(226,53),(250,58),(273,61)]
    mask=Image.new('L',ref.size);d=ImageDraw.Draw(mask)
    shapes=[
      [(160,202),(171,172),(175,156),(178,159),(175,179),(180,187),(184,173),(188,150),(191,149),(192,177),(195,186),(199,180),(204,192),(209,185),(217,203),(211,205),(208,196),(204,201),(199,192),(194,200),(188,192),(184,184),(180,197),(175,186),(166,203)],
      [(139,224),(145,209),(151,201),(158,205),(161,200),(171,203),(175,200),(185,213),(181,217),(187,226),(176,235),(168,231),(163,234),(145,230)],
      [(187,207),(198,207),(198,201),(204,201),(206,205),(210,202),(214,203),(219,200),(226,202),(233,210),(232,218),(236,221),(233,232),(189,233),(187,228)],
      [(134,229),(145,231),(164,234),(187,237),(211,237),(233,235),(241,233),(245,235),(250,255),(246,258),(228,262),(198,265),(170,263),(149,259),(131,253)]
    ]
    for poly in shapes:d.polygon([(2*x,2*y) for x,y in poly],fill=255)
    mask=mask.filter(ImageFilter.GaussianBlur(.80))
    shell=[(172,42),(188,45),(211,49),(235,52),(260,55),(272,56),(282,54),(296,51),(320,50),(376,49),(394,50),(411,52),(425,51),(440,46),(453,35),(464,18),(469,11)]
    rgb=ref.load();maskpix=mask.load();w,h=768,768;out=Image.new('RGBA',(w,h));dst=out.load()
    for y in range(h):
        sy=14+y/(h-1)*454
        if sy<140:continue
        if sy>=175:
            k=next((i for i in range(1,len(shell)) if shell[i][0]>=sy),len(shell)-1)
            a,b=shell[k-1],shell[k];r=a[1]+(b[1]-a[1])*(sy-a[0])/(b[0]-a[0]);cx=196.1-max(0,sy-260)*.014
            for x in range(w):
                theta=((x/(w-1)+.5)%1-.5)*2*math.pi;u=math.sin(theta)
                sx=cx+u*r*.964
                R,G,B=rgb[round(2*sx),round(2*min(458,sy))]
                if abs(theta)>1.20 and sy<269:
                    # 实拍只显示正面，背面取本瓶未印字处的玻璃和液色。
                    m=max(0,min(1,(abs(theta)-1.20)/.43))
                    plain=rgb[round(2*(194+u*46)),round(2*(317+.23*(sy-190)))]
                    R,G,B=[round(v*(1-m)+b*m) for v,b in zip((R,G,B),plain)]
                dst[x,y]=(R,G,B,255)
            continue
        k=next((i for i in range(1,len(outline)) if outline[i][0]>=sy),len(outline)-1)
        a,b=outline[k-1],outline[k];r=a[1]+(b[1]-a[1])*(sy-a[0])/(b[0]-a[0])
        for x in range(w):
            theta=((x/(w-1)+.5)%1-.5)*2*math.pi
            if abs(theta)>1.50:continue
            sx=194.2+math.sin(theta)*r
            xx,yy=round(2*sx),round(2*sy)
            ink=maskpix[xx,yy]
            if ink:
                R,G,B=rgb[xx,yy]
                # 丝印周围的橙色是汽水，让三维液体自身显色。
                if B<.58*G and G>.48*R:ink=round(ink*max(0,min(1,(B/max(1,G)-.40)/.18)))
                dst[x,y]=(R,G,B,ink)
    out.save(ART/'bingfeng-label.webp',quality=93,method=6)

def workshop_cast():
    sheet=Image.new('RGBA',(744,528))
    settings=[
        ('ladies',2,[(82,111),(94,158),(95,177),(159,177),(161,155),(173,111)],(72,200,104,231),(90,177,164,448)),
        ('gentlemen',1,[(79,108),(88,153),(87,191),(165,191),(165,155),(169,108)],(57,221,75,255),(85,191,168,450)),
        ('ladies',1,[(80,109),(89,157),(91,184),(158,184),(161,152),(169,109)],(69,168,89,194),(89,184,161,448)),
    ]
    for i,(file,n,neck,swatch,waist) in enumerate(settings):
        im=Image.open(ART/(file+'.webp')).convert('RGBA').crop((248*n,0,248*(n+1),464))
        body=Image.new('RGBA',im.size); mask=Image.new('L',im.size)
        ImageDraw.Draw(mask).polygon([(0,0),(0,102),*neck,(248,102),(248,0)],fill=255)
        body.paste(im,(0,0),mask)
        x0,y0,x1,y1=waist
        for y in range(y0,y1+1):
            f=(y-y0)/(y1-y0);srcy=round((299 if i==1 else 303)*(1-f)+455*f)
            spread=round(32*f);srcleft=round((100 if i==1 else 103)*(1-f)+(44 if i==1 else 41)*f)
            srcright=round((157 if i==1 else 146)*(1-f)+(213 if i==1 else 202)*f)
            row=im.crop((srcleft,srcy,srcright,srcy+1)).resize((x1-x0+2*spread,1),LANCZOS)
            body.paste(row,(x0-spread,y))
        if i==0:
            seated=Image.new('RGBA',(248,385))
            seated.paste(body.crop((0,0,248,176)),(0,0))
            for y in range(176,381):
                f=(y-176)/204;sy=round(176+f*(448-176))
                # 坐姿裙褶在膝部摊开，再垂落到踏板旁。
                scale=1+.43*math.sin(math.pi*f)
                strip=body.crop((0,sy,248,sy+1)).resize((round(248*scale),1),LANCZOS)
                seated.paste(strip,((248-strip.width)//2,y))
            body=seated
        sheet.paste(body,(248*i,0))
        patch=im.crop(swatch).resize((120,56),LANCZOS);sheet.paste(patch,(248*i+64,468))
    sheet.save(ART/'workshop-cast.webp',quality=93,method=6)

if __name__=='__main__':
    ap=argparse.ArgumentParser();ap.add_argument('photos',type=Path,help='存放 official.jpg、lady.jpg、soda.jpg 的目录')
    args=ap.parse_args();shadow_players(args.photos);bottle_label(args.photos);workshop_cast()
