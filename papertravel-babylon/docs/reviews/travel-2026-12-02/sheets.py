"""把原尺寸浏览器实拍排成按实际经过顺序编号的检片页。"""
import sys
from pathlib import Path

from PIL import Image, ImageDraw

audit = Path(__file__).resolve().parent
stage = sys.argv[1]
first = int(sys.argv[2])
last = int(sys.argv[3])
folder = audit / stage
rows = []
for number in range(first, last + 1):
    stem = f"{number:02d}"
    desktop = Image.open(folder / "desktop" / (stem + ".webp")).convert("RGB")
    phone = Image.open(folder / "phone" / (stem + ".webp")).convert("RGB")
    motion = Image.open(folder / "phone" / (stem + "-phases.webp")).convert("RGB")
    row = Image.new("RGB", (1030, 179), "#ece4cf")
    desktop.thumbnail((268, 179))
    phone.thumbnail((90, 179))
    row.paste(desktop, (28, 0))
    row.paste(phone, (307, 0))
    row.paste(motion, (402, 22))
    ImageDraw.Draw(row).text((5, 79), stem, fill="#312a21")
    rows.append(row)
sheet = Image.new("RGB", (1030, 182 * len(rows)), "#fff7e7")
for i, row in enumerate(rows):
    sheet.paste(row, (0, 182 * i))
sheet.save(folder / f"view-{first:02d}-{last:02d}.webp", quality=90)
