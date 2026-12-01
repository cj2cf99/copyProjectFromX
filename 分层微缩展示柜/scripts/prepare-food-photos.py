"""将实拍食物从原来的视角校正到碗、饼与切口各自的 UV。参数是原照目录。"""
from pathlib import Path
import sys
from PIL import Image, ImageOps

root = Path(__file__).resolve().parents[1]
sources = Path(sys.argv[1])
size = 384
# 中点与两根投影半轴用相片宽高的比例表示。圆周以外的餐盘和桌面不进入模型。
regions = [
    ("bun", (.320, .252), (.240, -.077), (.025, .084)),       # 白吉馍饼壳
    ("fan", (.454, .661), (.110, .038), (-.009, .070)),       # 刀口处的卤肉
    ("liangpi", (.506, .489), (.321, .000), (.000, .257)),    # 西安凉皮
    ("soup", (.517, .607), (.426, -.020), (.006, .267)),      # 汤面、羊肉与馍粒
    ("shaanxi-guokui", (.508, .426), (.042, -.009), (.004, .016)), # 陕西年集锅盔
    ("shaanxi-guokui", (.470, .566), (.046, -.027), (.016, .030)), # 切开大饼的烙花
    ("fan", (.542,.823), (.134,.011), (-.002,.017)),             # 馍瓤薄边
    ("fan", (.565,.538), (.170,.063), (-.018,.060)),             # 铁圈烙花
]
atlas = Image.new("RGB", (size * 4, size * 2))
for i, (name, (cx, cy), (ux, uy), (vx, vy)) in enumerate(regions):
    with Image.open(sources / (name + (".png" if name=="shaanxi-guokui" else ".jpg"))) as raw:
        image = ImageOps.exif_transpose(raw).convert("RGB")
    w, h = image.size
    coeff = (2*ux*w/size, 2*vx*w/size, (cx-ux-vx)*w,
             2*uy*h/size, 2*vy*h/size, (cy-uy-vy)*h)
    tile = image.transform((size, size), Image.Transform.AFFINE, coeff, Image.Resampling.BICUBIC)
    if i==1:
        # 沿真实开口逐段展开上下边缘，令肉丝在模型上保有原来的宽高比。
        points=[(181,243,259),(198,216,275),(224,211,287),(255,218,295),
                (285,230,300),(318,243,300),(351,254,297),(387,269,290),(412,276,284)]
        mesh=[]
        for j,((x,a,b),(xx,aa,bb)) in enumerate(zip(points,points[1:])):
            dest=(round(j*size/8),0,round((j+1)*size/8),size)
            mesh.append((dest,tuple(value*(w/580 if k%2==0 else h/388)
                   for k,value in enumerate([x,a,x,b,xx,bb,xx,aa]))))
        tile=image.transform((size,size),Image.Transform.MESH,mesh,Image.Resampling.BICUBIC)
    atlas.paste(tile, (i % 4 * size, i // 4 * size))
atlas.save(root / "src/art/food-photographs.webp", quality=91, method=6)
