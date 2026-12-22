"""프로게이머 키우기 — 600x600 앱 로고 (다크 네이비 풀블리드).

앱인토스 검수 기준: 로고는 600x600 정사각형, 모서리 둥글림 없음, 투명 배경 금지.
배경 네이비(#0a1038 → #05081f 그라데이션)로 캔버스 네 모서리 끝까지 불투명하게 채우고,
중앙에 월드챔피언 캐릭터(char-8.webp) 네온 프레임 + 트로피 배지 + 포인트 타이포를 배치한다.
"""
from PIL import Image, ImageDraw, ImageFilter, ImageFont

S = 600
SS = 4
W = S * SS
BASE = '/workspace/work/apps-in-toss-progamer'
OUT = f'{BASE}/app-logo-600.png'
CHAR = f'{BASE}/public/assets/char-8.webp'


def lerp(a, b, t):
    return tuple(int(round(a[i] + (b[i] - a[i]) * t)) for i in range(len(a)))


def rgba(hex_color, a=255):
    h = hex_color.lstrip('#')
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), a)


# --- Background: full-bleed diagonal navy gradient (opaque, no rounded corners) ---
c0 = (10, 16, 56)    # #0a1038
c1 = (5, 8, 31)      # #05081f
img = Image.new('RGBA', (W, W), c0 + (255,))
px = img.load()
for y in range(W):
    for x in range(W):
        t = (x * 0.35 + y) / (W * 1.35)
        r, g, b = lerp(c0, c1, t)
        px[x, y] = (r, g, b, 255)

# --- Glow blobs (cyan top-left, purple bottom-right) ---
glow = Image.new('RGBA', (W, W), (0, 0, 0, 0))
gd = ImageDraw.Draw(glow)
gd.ellipse([-W * 0.30, -W * 0.34, W * 0.62, W * 0.42], fill=(30, 230, 255, 72))
gd.ellipse([W * 0.42, W * 0.55, W * 1.34, W * 1.36], fill=(157, 107, 255, 82))
glow = glow.filter(ImageFilter.GaussianBlur(W * 0.09))
img = Image.alpha_composite(img, glow)

# --- Subtle dot grid ---
grid = Image.new('RGBA', (W, W), (0, 0, 0, 0))
gridd = ImageDraw.Draw(grid)
step = int(W * 0.052)
r = int(W * 0.0035)
for gy in range(step // 2, W, step):
    for gx in range(step // 2, W, step):
        gridd.ellipse([gx - r, gy - r, gx + r, gy + r], fill=(30, 230, 255, 30))
img = Image.alpha_composite(img, grid)
d = ImageDraw.Draw(img)

# --- Character panel (rounded rect with neon cyan border + glow) ---
px0, py0, px1, py1 = W * 0.085, W * 0.20, W * 0.915, W * 0.795
rad = W * 0.095

# panel drop shadow
sh = Image.new('RGBA', (W, W), (0, 0, 0, 0))
ImageDraw.Draw(sh).rounded_rectangle([px0, py0 + W * 0.02, px1, py1 + W * 0.03], radius=rad, fill=(0, 0, 0, 150))
sh = sh.filter(ImageFilter.GaussianBlur(W * 0.03))
img = Image.alpha_composite(img, sh)

# outer neon glow
ng = Image.new('RGBA', (W, W), (0, 0, 0, 0))
ImageDraw.Draw(ng).rounded_rectangle([px0, py0, px1, py1], radius=rad, outline=(30, 230, 255, 220), width=int(W * 0.035))
ng = ng.filter(ImageFilter.GaussianBlur(W * 0.022))
img = Image.alpha_composite(img, ng)
d = ImageDraw.Draw(img)

# panel base fill
d.rounded_rectangle([px0, py0, px1, py1], radius=rad, fill=(13, 20, 64, 255))

# character art — crop generous region around face + trophy, cover the panel
art = Image.open(CHAR).convert('RGB')
aw, ah = art.size  # 559 x 280
crop_x0 = int(aw * 0.20)
crop_x1 = int(aw * 0.90)
crop_box = (crop_x0, 0, crop_x1, ah)
crop = art.crop(crop_box)
panel_w = int(px1 - px0)
panel_h = int(py1 - py0)
scale = max(panel_w / crop.width, panel_h / crop.height)
crop = crop.resize((int(crop.width * scale + 0.5), int(crop.height * scale + 0.5)), Image.LANCZOS)
# center horizontally, top-align vertically so face/head show
cx = (crop.width - panel_w) // 2
cy = int((crop.height - panel_h) * 0.42)
crop = crop.crop((cx, cy, cx + panel_w, cy + panel_h))

# rounded mask for the art
mask = Image.new('L', (panel_w, panel_h), 0)
ImageDraw.Draw(mask).rounded_rectangle([0, 0, panel_w, panel_h], radius=rad, fill=255)
img.paste(crop.convert('RGBA'), (int(px0), int(py0)), mask)
d = ImageDraw.Draw(img)

# crisp neon border on top
d.rounded_rectangle([px0, py0, px1, py1], radius=rad, outline=(30, 230, 255, 255), width=int(W * 0.014))
# inner highlight line
d.rounded_rectangle([px0 + W * 0.012, py0 + W * 0.012, px1 - W * 0.012, py1 - W * 0.012], radius=rad - W * 0.012,
                    outline=(255, 255, 255, 40), width=int(W * 0.004))

# --- Top title: PRO GAMER ---
font_en = ImageFont.truetype('/usr/share/fonts/truetype/freefont/FreeSansBoldOblique.ttf', int(W * 0.078))
title = 'PRO GAMER'
tb = ImageDraw.Draw(img).textbbox((0, 0), title, font=font_en)
tw, th = tb[2] - tb[0], tb[3] - tb[1]
tx = (W - tw) / 2 - tb[0]
ty = W * 0.045 - tb[1]
# glow behind title
tl = Image.new('RGBA', (W, W), (0, 0, 0, 0))
ImageDraw.Draw(tl).text((tx, ty), title, font=font_en, fill=(30, 230, 255, 200), stroke_width=int(W * 0.006), stroke_fill=(30, 230, 255, 200))
tl = tl.filter(ImageFilter.GaussianBlur(W * 0.012))
img = Image.alpha_composite(img, tl)
d = ImageDraw.Draw(img)
d.text((tx, ty), title, font=font_en, fill=(244, 247, 255, 255), stroke_width=int(W * 0.0035), stroke_fill=(10, 16, 56, 255))

# --- Bottom Korean label ---
font_kr = ImageFont.truetype('/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.ttf', int(W * 0.072))
kr = '프로게이머 키우기'
kb = d.textbbox((0, 0), kr, font=font_kr, stroke_width=int(W * 0.004))
kw, kh = kb[2] - kb[0], kb[3] - kb[1]
kx = (W - kw) / 2 - kb[0]
ky = W * 0.845 - kb[1] + (W * 0.06 - kh) / 2
d.text((kx, ky), kr, font=font_kr, fill=(255, 233, 168, 255), stroke_width=int(W * 0.004), stroke_fill=(60, 42, 10, 255))

# --- Gold trophy-star badge overlapping top-right of the panel ---
bx, by, br = W * 0.845, W * 0.205, W * 0.105
# glow
bg = Image.new('RGBA', (W, W), (0, 0, 0, 0))
ImageDraw.Draw(bg).ellipse([bx - br, by - br, bx + br, by + br], fill=(255, 201, 77, 130))
bg = bg.filter(ImageFilter.GaussianBlur(W * 0.018))
img = Image.alpha_composite(img, bg)
d = ImageDraw.Draw(img)
d.ellipse([bx - br, by - br, bx + br, by + br], fill=(255, 201, 77, 255), outline=(255, 244, 200, 255), width=int(W * 0.009))
d.ellipse([bx - br * 0.78, by - br * 0.78, bx + br * 0.78, by + br * 0.78], outline=(170, 110, 10, 120), width=int(W * 0.005))
# star
import math
pts = []
for i in range(10):
    ang = -math.pi / 2 + i * math.pi / 5
    rr = br * (0.58 if i % 2 == 0 else 0.25)
    pts.append((bx + math.cos(ang) * rr, by + math.sin(ang) * rr))
d.polygon(pts, fill=(60, 38, 0, 255))

# --- Small cyan "Lv.9" ribbon bottom-left of panel ---
f_lv = ImageFont.truetype('/usr/share/fonts/truetype/freefont/FreeSansBold.ttf', int(W * 0.042))
lv = 'LV.9'
lvb = d.textbbox((0, 0), lv, font=f_lv)
lw = lvb[2] - lvb[0]
lx0, ly0, lx1, ly1 = W * 0.075, W * 0.715, W * 0.075 + lw + W * 0.06, W * 0.715 + W * 0.075
d.rounded_rectangle([lx0, ly0, lx1, ly1], radius=(ly1 - ly0) / 2, fill=(30, 230, 255, 255), outline=(4, 34, 43, 180), width=int(W * 0.005))
d.text((lx0 + W * 0.03, ly0 + (ly1 - ly0 - (lvb[3] - lvb[1])) / 2 - lvb[1]), lv, font=f_lv, fill=(3, 34, 43, 255))

# --- Flatten to opaque RGB and downsample ---
flat = Image.new('RGB', (W, W), c0)
flat.paste(img.convert('RGB'), (0, 0))
out = flat.resize((S, S), Image.LANCZOS)
out.save(OUT, 'PNG', optimize=True)
print('saved', OUT, out.size, out.mode)
