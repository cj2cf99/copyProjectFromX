"""横向并排同类地标，每列上下保留同一手机浏览器经过机位的改前和改后。"""
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

root = Path(__file__).resolve().parent
output, *spots = sys.argv[1:]
font = ImageFont.truetype("C:/Windows/Fonts/msyh.ttc", 17)
sheet = Image.new("RGB", (80 + 342 * len(spots), 488), "#f2ebd8")
ink = ImageDraw.Draw(sheet)
for row, (phase, label) in enumerate([("before", "改前"), ("after", "改后")]):
    ink.text((12, 130 + row * 225), label, font=font, fill="#413b32")
    for col, spot in enumerate(spots):
        region, index, title = spot.split(",")
        folder = root / "r1/operations/regional" / region
        source = folder / (phase + ".webp")
        if phase == "after" and not source.exists():
            source = folder / "before.webp"
        im = Image.open(source)
        x = int(index) * 366 + 12
        y = im.height - 225
        sheet.paste(im.crop((x, y, x + 342, y + 220)), (80 + col * 342, 38 + row * 225))
        if row == 0:
            ink.text((88 + 342 * col, 6), title, font=font, fill="#413b32")
sheet.save(root / (output + ".webp"), quality=91)
