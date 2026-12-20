"""Label the PNG generated from the production-kernel diagnostic PPM."""
from argparse import ArgumentParser
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

parser = ArgumentParser()
parser.add_argument("input", type=Path)
parser.add_argument("output", type=Path)
a = parser.parse_args()
surface = Image.open(a.input)
img = Image.new("RGB", (1240, 584), "#15191b")
img.paste(surface, (20, 83))
d = ImageDraw.Draw(img)
bold = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
plain = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
font = lambda f, size: ImageFont.truetype(f, size)
d.text((20, 17), "One stroke, four surfaces", font=font(bold, 29), fill="#f2f1ed")
d.text((21, 55), "Diagnostic swatch  /  violet alcohol ink  /  raking light  /  nearly dry", font=font(plain, 15), fill="#b8c3c6")
for i, (title, note) in enumerate([
    ("01  Chalky rust", "Pigment sinks into pits"),
    ("02  Lifted paint", "Gap breaks the film, lip catches ink"),
    ("03  Seated hex bolt", "Thin bevel, dark seating crease"),
    ("04  Chipped wood", "Feathered stain follows the fibres"),
]):
    x = 20 + 300*i
    d.text((x, 521), title, font=font(bold, 16), fill="#edf0ed")
    d.text((x, 548), note, font=font(plain, 13), fill="#aeb8bb")
img.save(a.output)
