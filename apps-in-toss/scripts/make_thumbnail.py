"""콘솔 썸네일(1932x828) — PIL 2x 슈퍼샘플링 + Noto Sans CJK KR."""
import math
from PIL import Image, ImageDraw, ImageFilter, ImageFont

BASE = '/workspace/work/apps-in-toss-progamer'
OUT = f'{BASE}/console-assets/thumb-1932x828.png'
CHAR = f'{BASE}/public/assets/char-8.webp'
FONT_KR = '/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.ttf'

S = 2  # supersampling
W, H = 1932 * S, 828 * S


def px(v):
    return int(round(v * S))


def font(size):
    return ImageFont.truetype(FONT_KR, px(size))


def text_w(draw, text, f, sw=0):
    b = draw.textbbox((0, 0), text, font=f, stroke_width=sw)
    return b[2] - b[0], b[3] - b[1], b


def alpha_layer():
    return Image.new('RGBA', (W, H), (0, 0, 0, 0))


img = Image.new('RGBA', (W, H), (5, 8, 31, 255))
pxd = img.load()
c0, c1 = (10, 16, 56), (5, 8, 31)
for y in range(H):
    for x in range(W):
        t = (x * 0.35 + y) / (W * 0.9 + H)
        pxd[x, y] = tuple(int(c0[i] + (c1[i] - c0[i]) * max(0, min(1, t))) for i in range(3)) + (255,)

# glows
glow = alpha_layer()
gd = ImageDraw.Draw(glow)
gd.ellipse([px(-300), px(-360), px(900), px(520)], fill=(30, 230, 255, 92))
gd.ellipse([px(1180), px(320), px(2300), px(1300)], fill=(157, 107, 255, 108))
glow = glow.filter(ImageFilter.GaussianBlur(px(140)))
img = Image.alpha_composite(img, glow)

# dot grid (left)
dots = alpha_layer()
dd = ImageDraw.Draw(dots)
for gy in range(px(24), H, px(46)):
    for gx in range(px(24), px(1240), px(46)):
        a = int(46 * max(0.0, 1 - gx / px(1240)))
        dd.ellipse([gx - px(2), gy - px(2), gx + px(2), gy + px(2)], fill=(30, 230, 255, a))
img = Image.alpha_composite(img, dots)
d = ImageDraw.Draw(img)

# ---- right character panel ----
px0, py0, px1, py1 = px(1290), px(88), px(1834), px(740)
rad = px(76)
sh = alpha_layer()
ImageDraw.Draw(sh).rounded_rectangle([px0, py0 + px(20), px1, py1 + px(26)], radius=rad, fill=(0, 0, 0, 170))
sh = sh.filter(ImageFilter.GaussianBlur(px(36)))
img = Image.alpha_composite(img, sh)
ng = alpha_layer()
ImageDraw.Draw(ng).rounded_rectangle([px0, py0, px1, py1], radius=rad, outline=(30, 230, 255, 230), width=px(26))
ng = ng.filter(ImageFilter.GaussianBlur(px(26)))
img = Image.alpha_composite(img, ng)
d = ImageDraw.Draw(img)

panel_w, panel_h = px1 - px0, py1 - py0
art = Image.open(CHAR).convert('RGB')
aw, ah = art.size
crop = art.crop((int(aw * 0.16), 0, int(aw * 0.92), ah))
scale = max(panel_w / crop.width, panel_h / crop.height)
crop = crop.resize((int(crop.width * scale + 0.5), int(crop.height * scale + 0.5)), Image.LANCZOS)
cx = (crop.width - panel_w) // 2 + px(60)
cy = int((crop.height - panel_h) * 0.16)
crop = crop.crop((cx, cy, cx + panel_w, cy + panel_h))
mask = Image.new('L', (panel_w, panel_h), 0)
ImageDraw.Draw(mask).rounded_rectangle([0, 0, panel_w, panel_h], radius=rad, fill=255)
img.paste(crop.convert('RGBA'), (px0, py0), mask)
d = ImageDraw.Draw(img)
d.rounded_rectangle([px0, py0, px1, py1], radius=rad, outline=(30, 230, 255, 255), width=px(12))
d.rounded_rectangle([px0 + px(14), py0 + px(14), px1 - px(14), py1 - px(14)], radius=rad - px(14), outline=(255, 255, 255, 60), width=px(4))

# gold star badge
bx, by, br = px1 - px(10), py0 + px(10), px(86)
bg = alpha_layer()
ImageDraw.Draw(bg).ellipse([bx - br, by - br, bx + br, by + br], fill=(255, 201, 77, 140))
bg = bg.filter(ImageFilter.GaussianBlur(px(18)))
img = Image.alpha_composite(img, bg)
d = ImageDraw.Draw(img)
d.ellipse([bx - br, by - br, bx + br, by + br], fill=(255, 201, 77, 255), outline=(255, 244, 200, 255), width=px(9))
pts = []
for i in range(10):
    ang = -math.pi / 2 + i * math.pi / 5
    rr = br * (0.58 if i % 2 == 0 else 0.25)
    pts.append((bx + math.cos(ang) * rr, by + math.sin(ang) * rr))
d.polygon(pts, fill=(60, 38, 0, 255))

# ---- left text block ----
left = px(118)

# chip
f_chip = font(34)
chip_txt = '방치형 커리어 성장 게임'
cw, ch, cb = text_w(d, chip_txt, f_chip, px(2))
chip_h = px(70)
chip_layer = alpha_layer()
cd = ImageDraw.Draw(chip_layer)
cd.rounded_rectangle([left, px(92), left + cw + px(76), px(92) + chip_h], radius=chip_h // 2, fill=(12, 42, 74, 255), outline=(30, 230, 255, 255), width=px(4))
img = Image.alpha_composite(img, chip_layer)
d = ImageDraw.Draw(img)
d.text((left + px(38) - cb[0], px(92) + (chip_h - ch) // 2 - cb[1]), chip_txt, font=f_chip, fill=(30, 230, 255, 255), stroke_width=px(2), stroke_fill=(30, 230, 255, 255))

# title
f_title = font(168)
t1, t2 = '프로게이머', '키우기'
x1, y1 = left - px(6), px(190)
_, h1, _ = text_w(d, t1, f_title, px(9))
t2_y = y1 + h1 + px(24)
_, h2, _ = text_w(d, t2, f_title, px(9))
d.text((x1, y1), t1, font=f_title, fill=(244, 247, 255, 255), stroke_width=px(9), stroke_fill=(244, 247, 255, 255))
gl = alpha_layer()
ImageDraw.Draw(gl).text((x1, t2_y), t2, font=f_title, fill=(30, 230, 255, 200), stroke_width=px(9), stroke_fill=(30, 230, 255, 200))
gl = gl.filter(ImageFilter.GaussianBlur(px(18)))
img = Image.alpha_composite(img, gl)
d = ImageDraw.Draw(img)
d.text((x1, t2_y), t2, font=f_title, fill=(30, 230, 255, 255), stroke_width=px(9), stroke_fill=(30, 230, 255, 255))

# subtitle
f_sub = font(46)
sub_y = t2_y + h2 + px(44)
d.text((left, sub_y), 'PC방 알바생에서 월드챔피언까지 · 하루 3분', font=f_sub, fill=(219, 230, 255, 255), stroke_width=px(2), stroke_fill=(219, 230, 255, 255))

# tags
f_tag = font(34)
tags = ['8개 리그 · 64스테이지', '장비 8단계 성장', '주간 시즌 랭킹']
tx = left
ty = sub_y + px(88)
tag_h = px(76)
for t in tags:
    tw, th, tb = text_w(d, t, f_tag, px(2))
    box = [tx, ty, tx + tw + px(64), ty + tag_h]
    tl = alpha_layer()
    ImageDraw.Draw(tl).rounded_rectangle(box, radius=px(20), fill=(22, 31, 71, 255), outline=(30, 230, 255, 150), width=px(3))
    img = Image.alpha_composite(img, tl)
    d = ImageDraw.Draw(img)
    d.text((tx + px(32) - tb[0], ty + (tag_h - th) // 2 - tb[1]), t, font=f_tag, fill=(244, 247, 255, 255), stroke_width=px(2), stroke_fill=(244, 247, 255, 255))
    tx = box[2] + px(20)

# downsample to 1932x828
out = img.convert('RGB').resize((1932, 828), Image.LANCZOS)
out.save(OUT, 'PNG', optimize=True)
print('saved', OUT, out.size)
