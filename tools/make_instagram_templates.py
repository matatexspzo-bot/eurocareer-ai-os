#!/usr/bin/env python3
"""Eurocareer Instagram Templates — blue (#0066e8) / red (#ff2438) theme.
Regenerate anytime:  python3 tools/make_instagram_templates.py
Output: instagram-templates/*.png (1080x1080 + 1080x1920 story) + preview collage.
"""
from PIL import Image, ImageDraw, ImageFont, ImageChops
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "instagram-templates")
os.makedirs(OUT, exist_ok=True)

BLUE = (0, 102, 232); RED = (255, 36, 56); NAVY = (3, 20, 61); WHITE = (255, 255, 255)
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
REG = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"

def font(sz, bold=True):
    return ImageFont.truetype(BOLD if bold else REG, sz)

def diag_gradient(w, h, c1, c2):
    small_w, small_h = 320, 320
    im = Image.new("RGB", (small_w, small_h))
    px = im.load()
    for y in range(small_h):
        for x in range(small_w):
            t = (x + y) / (2 * (small_w - 1))
            px[x, y] = tuple(int(c1[i] + (c2[i] - c1[i]) * t) for i in range(3))
    return im.resize((w, h), Image.BICUBIC)

def tight_logo():
    im = Image.open(os.path.join(ROOT, "assets", "logo.png")).convert("RGB")
    gray = im.convert("L")
    # bounding box of non-white content
    bbox = gray.point(lambda v: 255 if v < 242 else 0).getbbox()
    if bbox:
        pad = 24
        bbox = (max(0, bbox[0]-pad), max(0, bbox[1]-pad), min(im.width, bbox[2]+pad), min(im.height, bbox[3]+pad))
        im = im.crop(bbox)
    return im

LOGO = tight_logo()

def paste_logo_card(base, x, y, cw, ch):
    d = ImageDraw.Draw(base)
    d.rounded_rectangle([x, y, x+cw, y+ch], radius=18, fill=WHITE)
    lw, lh = LOGO.size
    scale = min((cw-28)/lw, (ch-28)/lh)
    nw, nh = int(lw*scale), int(lh*scale)
    base.paste(LOGO.resize((nw, nh), Image.LANCZOS), (x+(cw-nw)//2, y+(ch-nh)//2))

def centered(d, cx, y, text, fnt, fill=WHITE):
    w = d.textlength(text, font=fnt)
    d.text((cx-w/2, y), text, font=fnt, fill=fill)
    return y + fnt.size

def footer(d, W, H, big=False):
    fh = 132 if big else 96
    d.rectangle([0, H-fh, W, H], fill=WHITE)
    f1 = font(31 if big else 28)
    f2 = font(23 if big else 21, bold=False)
    t1 = "WhatsApp +48 729 450 193   •   eurocareerhub@proton.me"
    t2 = "Generała Władysława Andersa 2, 11-700 Mrągowo, Poland   •   @eurocareer2016"
    centered(d, W/2, H-fh+14, t1, f1, fill=(0, 70, 180))
    centered(d, W/2, H-fh+14+f1.size+8, t2, f2, fill=(60, 60, 60))

def template(fname, badge, lines, line_colors, sub, bullets, cta, reverse=False, note=None, story=False):
    W, H = (1080, 1920) if story else (1080, 1080)
    c1, c2 = (RED, BLUE) if reverse else (BLUE, RED)
    im = diag_gradient(W, H, (0, 60, 160) if not reverse else (120, 0, 30), c2)
    d = ImageDraw.Draw(im, "RGBA")
    cx = W/2
    scale = 1.75 if story else 1.0

    # decorative arrow (brand motif) bottom-right, translucent
    ay = int(H*0.62)
    d.polygon([(W-420, ay), (W-210, ay), (W-210, ay-120), (W-40, ay+30), (W-210, ay+180), (W-210, ay+60), (W-420, ay+60)], fill=(255, 255, 255, 28))
    # soft circles top-right
    for r, a in [(260, 26), (180, 34)]:
        d.ellipse([W-r-30, -r//2, W-30+r//2, r*0//1 + r//2], outline=(255, 255, 255, a), width=6)

    paste_logo_card(im, 44, 44, int(252*scale*0.8) if story else 252, int(140*scale*0.8) if story else 140)
    d = ImageDraw.Draw(im, "RGBA")
    # badge pill top-right
    bf = font(int(27*scale) if story else 27)
    tw = d.textlength(badge, font=bf)
    bx2 = W-48; bx1 = bx2-tw-52; by1 = 58; by2 = by1+int(58*scale) if story else by1+58
    d.rounded_rectangle([bx1, by1, bx2, by2], radius=(by2-by1)//2, fill=RED)
    d.text(((bx1+bx2)/2 - tw/2, by1 + ((by2-by1)-bf.size)/2 - 2), badge, font=bf, fill=WHITE)

    # headline
    y = int(H*0.24) if story else 232
    hf = font(int(112*scale) if story else 112)
    for line, col in zip(lines, line_colors):
        centered(d, cx, y, line, hf, fill=col)
        y += int(hf.size*1.08)
    # accent bar
    y += 14
    d.rounded_rectangle([cx-110, y, cx+110, y+14], radius=7, fill=RED)
    y += 38
    if sub:
        centered(d, cx, y, sub, font(int(40*scale) if story else 40, bold=False), fill=(235, 242, 255))
        y += int(66*scale) if story else 66

    # bullets card
    card_y = y + 10
    card_h = int(len(bullets) * (64*scale if story else 64)) + 44
    d.rounded_rectangle([64, card_y, W-64, card_y+card_h], radius=22, fill=(255, 255, 255, 26), outline=(255, 255, 255, 70), width=2)
    by = card_y + 24
    buf = font(int(37*scale) if story else 37)
    for b in bullets:
        d.rounded_rectangle([92, by+6, 92+34, by+40], radius=8, fill=RED)
        d.text((109 - d.textlength("✓", font=font(26))/2, by+8), "✓", font=font(26), fill=WHITE)
        d.text((146, by), b, font=buf, fill=WHITE)
        by += int(64*scale) if story else 64

    y = card_y + card_h + 30
    if note:
        centered(d, cx, y, note, font(24, bold=False), fill=(255, 255, 255))
        y += 34
    # CTA pill
    cf = font(int(36*scale) if story else 36)
    tw = d.textlength(cta, font=cf)
    pad = 44
    cw2 = min(W-120, tw+pad*2)
    chh = int(78*scale) if story else 78
    d.rounded_rectangle([cx-cw2/2, y, cx+cw2/2, y+chh], radius=chh//2, fill=WHITE)
    d.text((cx-tw/2, y+(chh-cf.size)/2-2), cta, font=cf, fill=(200, 10, 40))

    footer(d, W, H, big=story)
    path = os.path.join(OUT, fname)
    im.save(path, optimize=True)
    print("saved", fname, im.size)
    return path

LIGHTRED = (255, 110, 125)
template("brand-hero.png", "EUROCAREER", ["WORK IN", "EUROPE."], [WHITE, LIGHTRED],
         "Live in Europe. Connect Now.",
         ["Study in Germany, Italy & France", "Work Permits — Poland & Croatia", "Schengen Visits & Family"],
         "DM 'EUROPE' — FREE COUNSELLING")
template("poland-work.png", "PL • POLAND", ["WORK IN", "POLAND"], [WHITE, LIGHTRED],
         "Your gateway to European work",
         ["Employer work-permit guidance", "Salary & contract verification", "Residence (TRC) after arrival"],
         "DM 'POLAND' — CHECK ELIGIBILITY", reverse=True)
template("germany-study.png", "DE • GERMANY", ["STUDY IN", "GERMANY"], [WHITE, LIGHTRED],
         "Study • Ausbildung • EU Blue Card",
         ["APS + Blocked Account support", "German language A2-B1 planning", "Public universities guidance"],
         "DM 'GERMANY' — FREE ASSESSMENT",
         note="*Blocked account ~€11,904 indicative — verify current rules")
template("schengen-visit.png", "EU • SCHENGEN", ["EXPLORE", "29 COUNTRIES"], [WHITE, LIGHTRED],
         "One visa. Whole Europe.",
         ["Tourist & honeymoon trips", "Family visits & business travel", "Itinerary + insurance assistance"],
         "DM 'TOURIST' — PLAN MY TRIP", reverse=True)
template("free-counseling.png", "FREE • NO OBLIGATION", ["FREE", "COUNSELLING"], [WHITE, LIGHTRED],
         "Honest guidance. Transparent fees.",
         ["Profile & eligibility check", "Country, course & job options", "Step-by-step file roadmap"],
         "WHATSAPP +48 729 450 193")
template("your-europe-starts-here.png", "START TODAY", ["YOUR EUROPE", "VISA STARTS", "HERE"], [WHITE, LIGHTRED, WHITE],
         "3 simple steps with Eurocareer",
         ["1. Free counseling call", "2. Documents & filing", "3. Visa — fly & settle"],
         "CONNECT NOW — EUROCAREER", reverse=True)
template("story-work-europe.png", "EUROCAREER", ["WORK IN", "EUROPE."], [WHITE, LIGHTRED],
         "Live in Europe. Connect Now.",
         ["Study in Germany, Italy & France", "Work Permits — Poland & Croatia", "Schengen Visits & Family"],
         "DM 'EUROPE'", story=True)

# preview collage (6 squares)
files = ["brand-hero.png", "poland-work.png", "germany-study.png", "schengen-visit.png", "free-counseling.png", "your-europe-starts-here.png"]
collage = Image.new("RGB", (1620, 1080), WHITE)
for i, f in enumerate(files):
    t = Image.open(os.path.join(OUT, f)).resize((540, 540), Image.LANCZOS)
    collage.paste(t, ((i % 3)*540, (i//3)*540))
collage.save(os.path.join(OUT, "templates-preview.png"), optimize=True)
print("saved templates-preview.png")
