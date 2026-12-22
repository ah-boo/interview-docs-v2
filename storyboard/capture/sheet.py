# 캡처를 한 장에 여러 개 붙여 한눈에 본다
import sys, glob, os
from PIL import Image, ImageDraw, ImageFont
names = sys.argv[2:]
out = sys.argv[1]
W, H = 960, 600
cols = 2
rows = (len(names) + 1) // 2
sheet = Image.new('RGB', (W * cols, (H + 26) * rows), 'white')
d = ImageDraw.Draw(sheet)
f = ImageFont.truetype('C:/Windows/Fonts/malgun.ttf', 18)
for i, n in enumerate(names):
    im = Image.open(f'shots/{n}.png').resize((W, H), Image.LANCZOS)
    x, y = (i % cols) * W, (i // cols) * (H + 26)
    sheet.paste(im, (x, y + 26)); d.text((x + 6, y + 2), n, fill='red', font=f)
    d.rectangle([x, y + 26, x + W - 1, y + 26 + H - 1], outline='gray')
sheet.save(out)
