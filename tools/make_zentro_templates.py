#!/usr/bin/env python3
"""Eurocareer Instagram Templates — Zentro theme (exact reference: IG post DZFZP-aj4CX).
Theme: outer grey #DEDEDE, poster card #F2F2F2 rounded, sky-blue gradient hero
#4B7CB0->#92A6C0 with clouds, elegant serif headlines, lime #B5DC66 accents,
white pill nav, chat/phone mockups, muted logo row, 2 feature cards, footer pill.
Output: instagram-templates-zentro/*.png (1080x1354, 4:5) + preview collage.
Regenerate: python3 tools/make_zentro_templates.py
"""
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "instagram-templates-zentro")
os.makedirs(OUT, exist_ok=True)

GREY_BG = (222, 222, 222); CARD = (242, 242, 242); WHITE = (255, 255, 255)
SKY1 = (63, 109, 165); SKY2 = (145, 172, 203); LIME = (181, 220, 102); LIME_LT = (209, 228, 139)
INK = (17, 17, 17); GREY_TXT = (110, 110, 110); LOGO_GREY = (178, 178, 178)
SERIF_B = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"
SERIF = "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf"
SANS_B = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
SANS = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"

def F(sz, kind="sansb"):
    path = {"sansb": SANS_B, "sans": SANS, "serifb": SERIF_B, "serif": SERIF}[kind]
    return ImageFont.truetype(path, sz)

def vgrad(w, h, c1, c2):
    small = Image.new("RGB", (8, 256))
    for y in range(256):
        t = y/255
        col = tuple(int(c1[i]+(c2[i]-c1[i])*t) for i in range(3))
        for x in range(8): small.putpixel((x, y), col)
    return small.resize((w, h), Image.BICUBIC)

def tight_logo():
    im = Image.open(os.path.join(ROOT, "assets", "logo.png")).convert("RGB")
    bbox = im.convert("L").point(lambda v: 255 if v < 242 else 0).getbbox()
    if bbox:
        pad = 20
        bbox = (max(0, bbox[0]-pad), max(0, bbox[1]-pad), min(im.width, bbox[2]+pad), min(im.height, bbox[3]+pad))
        im = im.crop(bbox)
    return im
LOGO = tight_logo()

def shadow_card(base, box, radius, fill=WHITE):
    sh = Image.new("RGBA", base.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(sh)
    d.rounded_rectangle(box, radius=radius, fill=(0, 0, 0, 28))
    sh = sh.filter(ImageFilter.GaussianBlur(16))
    base.alpha_composite(sh, (0, 12))
    d = ImageDraw.Draw(base)
    d.rounded_rectangle(box, radius=radius, fill=fill)
    return d

def wrap(d, text, fnt, maxw):
    words, lines, cur = text.split(), [], ""
    for w in words:
        trial = (cur + " " + w).strip()
        if d.textlength(trial, font=fnt) <= maxw: cur = trial
        else: lines.append(cur); cur = w
    if cur: lines.append(cur)
    return lines

def fit_serif(d, lines, maxw, start=62):
    sz = start
    while sz > 34:
        f = F(sz, "serifb")
        if all(d.textlength(x, font=f) <= maxw for x in lines): return f
        sz -= 4
    return F(sz, "serifb")

def cloud(base, cx, cy, s=1.0):
    ov = Image.new("RGBA", base.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    puffs = [(-120, 10, 130), (-40, -25, 165), (55, -18, 150), (130, 12, 115), (0, 28, 180)]
    for dx, dy, r in puffs:
        r = int(r*s)
        d.ellipse([cx+dx*s-r, cy+dy*s-r*0.62, cx+dx*s+r, cy+dy*s+r*0.62], fill=(255, 255, 255, 235))
    ov = ov.filter(ImageFilter.GaussianBlur(7))
    base.alpha_composite(ov)

def poster(fname, badge_big, badge_cap, hero_lines, pill_text, middle_lines, f1, f2):
    W, H = 1080, 1354
    im = Image.new("RGBA", (W, H), GREY_BG + (255,))
    d = ImageDraw.Draw(im, "RGBA")
    # poster card
    d.rounded_rectangle([54, 54, 1026, 1246], radius=54, fill=CARD + (255,), outline=(255, 255, 255, 255), width=3)
    # sky hero (top rounded only): paste gradient, square off bottom corners
    sky = vgrad(972, 620, SKY1, SKY2).convert("RGBA")
    mask = Image.new("L", sky.size, 0)
    md = ImageDraw.Draw(mask)
    md.rounded_rectangle([0, 0, 972, 620], radius=54, fill=255)
    md.rectangle([0, 560, 972, 620], fill=255)
    im.paste(sky, (54, 54), mask)
    d = ImageDraw.Draw(im, "RGBA")
    cloud(im, -115, 415, 0.8); cloud(im, 1145, 445, 0.75)
    d = ImageDraw.Draw(im, "RGBA")

    # nav pill
    d.rounded_rectangle([150, 94, 930, 154], radius=30, fill=WHITE)
    d.ellipse([168, 106, 216, 154], fill=(15, 15, 15))
    for i, yy in enumerate((118, 128, 138)):
        d.line([182, yy, 202, yy], fill=WHITE, width=4)
    # center logo lockup
    lh = 40
    lw = int(LOGO.width * lh / LOGO.height)
    tf = F(26)
    tw = d.textlength("EUROCAREER", font=tf)
    total = lw + 12 + tw
    sx = 540 - total/2
    im.paste(LOGO.resize((lw, lh), Image.LANCZOS), (int(sx), 104))
    d.text((sx+lw+12, 110), "EUROCAREER", font=tf, fill=INK)
    # right outlined pill
    d.rounded_rectangle([722, 108, 922, 140], radius=16, outline=INK, width=3)
    rf = F(17)
    d.text((822 - d.textlength("Free Counselling", font=rf)/2, 114), "Free Counselling", font=rf, fill=INK)
    d = ImageDraw.Draw(im, "RGBA")

    # paper plane + dotted trail
    d.polygon([(812, 222), (872, 198), (844, 248), (834, 232), (822, 240)], fill=WHITE)
    for i in range(14):
        t = i/13
        x = 822 - 58*t; y = 238 + 52*t*t - 8*t
        d.ellipse([x-3, y-3, x+3, y+3], fill=(255, 255, 255, 200))

    # headline (serif, white, left)
    hf = fit_serif(d, hero_lines, 600)
    y = 196
    for line in hero_lines:
        d.text((168, y), line, font=hf, fill=WHITE)
        y += int(hf.size*1.14)
    # lime pill under headline
    pf = F(24)
    pw = d.textlength(pill_text, font=pf) + 52
    py = y + 16
    d.rounded_rectangle([168, py, 168+pw, py+46], radius=23, fill=LIME)
    d.text((192, py+9), pill_text, font=pf, fill=INK)

    # right badge: big lime serif + caption
    bf = F(84, "serifb")
    bw = d.textlength(badge_big, font=bf)
    d.text((910-bw/2, 254), badge_big, font=bf, fill=LIME)
    cf = F(21, "sans")
    cw = d.textlength(badge_cap, font=cf)
    d.text((910-cw/2, 346), badge_cap, font=cf, fill=WHITE)

    # --- left chat mockup card ---
    cx1, cy1, cx2, cy2 = 150, 432, 652, 668
    d = shadow_card(im, [cx1+4, cy1+10, cx2+4, cy2+10], 26, (0, 0, 0, 0))
    d = ImageDraw.Draw(im, "RGBA")
    d.rounded_rectangle([cx1, cy1, cx2, cy2], radius=26, fill=WHITE)
    # header
    for i, (gx, gy) in enumerate([(0, 0), (16, 0), (0, 16), (16, 16)]):
        d.ellipse([cx1+22+gx, cy1+20+gy, cx1+28+gx, cy1+26+gy], fill=INK)
    d.text((cx1+52, cy1+16), "Chats", font=F(28, "serifb"), fill=INK)
    d.rounded_rectangle([cx2-150, cy1+18, cx2-26, cy1+44], radius=13, outline=(205, 205, 205), width=2)
    d.text((cx2-138, cy1+22), "Search", font=F(17, "sans"), fill=(170, 170, 170))
    # contact rows
    names = ["Counselor", "Candidate", "Employer", "Student"]
    ava_cols = [(214, 164, 120), (150, 110, 80), (120, 84, 60), (190, 140, 105)]
    for i in range(4):
        ry = cy1 + 62 + i*44
        if i == 0:
            d.rounded_rectangle([cx1+16, ry-6, cx1+196, ry+34], radius=18, fill=LIME_LT)
        d.ellipse([cx1+24, ry+1, cx1+48, ry+25], fill=ava_cols[i] + (255,))
        d.text((cx1+58, ry), names[i], font=F(17), fill=INK)
        d.rounded_rectangle([cx1+58, ry+21, cx1+150, ry+29], radius=4, fill=(222, 222, 222))
    # divider + chat bubbles
    d.line([cx1+218, cy1+58, cx1+218, cy2-20], fill=(235, 235, 235), width=3)
    d.text((cx1+238, cy1+66), names[0], font=F(20), fill=INK)
    bubbles = [(245, 96, 150, (244, 244, 244)), (330, 132, 122, LIME_LT), (245, 168, 95, (244, 244, 244)), (345, 204, 115, LIME_LT)]
    for bx_off, by_off, bw_, bc in bubbles:
        bx, by = cx1+bx_off, cy1+by_off
        d.rounded_rectangle([bx, by, bx+bw_, by+26], radius=11, fill=bc + (255,))
        d.rounded_rectangle([bx+12, by+13, bx+bw_-55, by+19], radius=3, fill=(205, 205, 205))

    # --- right tilted candidate card ---
    card = Image.new("RGBA", (260, 336), (0, 0, 0, 0))
    cd = ImageDraw.Draw(card)
    cd.rounded_rectangle([4, 4, 256, 332], radius=24, fill=WHITE)
    cd.ellipse([88, 34, 172, 118], fill=SKY2 + (255,))
    cd.text((112, 62), "EC", font=F(32), fill=WHITE)
    cd.rounded_rectangle([52, 138, 208, 158], radius=10, fill=(232, 232, 232))
    cd.rounded_rectangle([72, 170, 188, 186], radius=8, fill=(240, 240, 240))
    rn = F(21)
    cd.text((130-cd.textlength("Visa Approved", font=rn)/2, 204), "Visa Approved", font=rn, fill=INK)
    ck = F(34)
    cd.text((130-cd.textlength("✓", font=ck)/2, 230), "✓", font=ck, fill=(120, 180, 40))
    cd.ellipse([52, 274, 92, 314], fill=(220, 220, 220))
    cd.ellipse([110, 268, 150, 308], fill=(240, 60, 60))
    cd.text((122, 278), "☎", font=F(22), fill=WHITE)
    cd.ellipse([168, 274, 208, 314], fill=(220, 220, 220))
    card = card.rotate(-5, expand=True, resample=Image.BICUBIC)
    im.alpha_composite(card, (662, 364))
    d = ImageDraw.Draw(im, "RGBA")

    # muted destinations row
    items = ["GERMANY", "POLAND", "SCHENGEN", "ITALY", "FRANCE"]
    fnt = F(26)
    widths = [d.textlength(x, font=fnt) for x in items]
    total = sum(widths) + 46*(len(items)-1)
    x = (1080-total)/2
    for it, wd in zip(items, widths):
        d.text((x, 742), it, font=fnt, fill=(175, 175, 175))
        x += wd + 46

    # middle serif headline
    mf = fit_serif(d, middle_lines, 860, start=58)
    y = 794
    for line in middle_lines:
        d.text(((1080-d.textlength(line, font=mf))/2, y), line, font=mf, fill=INK)
        y += int(mf.size*1.16)

    # feature cards
    def feature(box, title, desc, variant):
        x1, y1, x2, y2 = box
        shadow_card(im, [x1+3, y1+8, x2+3, y2+8], 28, (0, 0, 0, 0))
        dd = ImageDraw.Draw(im, "RGBA")
        dd.rounded_rectangle(box, radius=28, fill=WHITE, outline=(238, 238, 238), width=2)
        _tsz = 34
        while _tsz > 19 and dd.textlength(title, font=F(_tsz, "serifb")) > x2-x1-52: _tsz -= 2
        dd.text((x1+30, y1+24), title, font=F(_tsz, "serifb"), fill=INK)
        yy = y1 + 74
        for ln in wrap(dd, desc, F(20, "sans"), x2-x1-56)[:3]:
            dd.text((x1+30, yy), ln, font=F(20, "sans"), fill=GREY_TXT); yy += 28
        if variant == "chat":
            dd.rounded_rectangle([x1+30, y2-58, x1+208, y2-16], radius=20, fill=LIME)
            tf2 = F(20)
            dd.text((x1+52, y2-47), "WhatsApp ✓", font=tf2, fill=INK)
            dd.polygon([(x1+216, y2-44), (x1+240, y2-32), (x1+216, y2-20)], fill=LIME)
        else:
            dd.rounded_rectangle([x1+30, y2-64, x1+92, y2-16], radius=12, fill=LIME)  # lime square (reference)
            dd.rounded_rectangle([x1+108, y2-58, x2-30, y2-38], radius=10, fill=(236, 236, 236))
            dd.rounded_rectangle([x1+108, y2-30, x2-70, y2-14], radius=8, fill=(242, 242, 242))
        return dd

    d = feature([84, 972, 516, 1196], f1[0], f1[1], "chat")
    d = feature([564, 972, 996, 1196], f2[0], f2[1], "bars")

    # footer (outside card)
    d.ellipse([62, 1274, 134, 1346], fill=WHITE, outline=(200, 200, 200), width=2)
    lh2 = 48; lw2 = int(LOGO.width*lh2/LOGO.height)
    im.paste(LOGO.resize((lw2, lh2), Image.LANCZOS), (98-lw2//2, 1286))
    d = ImageDraw.Draw(im, "RGBA")
    d.text((150, 1276), "WhatsApp +48 729 450 193", font=F(26), fill=INK)
    d.text((150, 1310), "eurocareerhub@proton.me  •  Generała Andersa 2, Mrągowo", font=F(20, "sans"), fill=(90, 90, 90))
    # right white pill button
    d.rounded_rectangle([786, 1280, 1022, 1342], radius=31, fill=WHITE)
    bf2 = F(27)
    txt = "Connect Now ↗"
    d.text((904-d.textlength(txt, font=bf2)/2, 1294), txt, font=bf2, fill=INK)

    path = os.path.join(OUT, fname)
    im.convert("RGB").save(path, optimize=True)
    print("saved", fname)

poster("brand-hero.png", "EU", "Europe Partner",
       ["Work in Europe.", "Live in Europe."], "Get Free Counselling",
       ["Everything You Need to", "Move to Europe Better"],
       ("Visa Guidance", "Study, work permits & Schengen visits — planned step-by-step for you."),
       ("Fast WhatsApp Support", "Replies, documents & appointments on WhatsApp +48 729 450 193."))
poster("poland-work.png", "PL", "Employer Verified",
       ["Work in Poland.", "Build Your Future."], "Check Eligibility",
       ["Everything You Need to", "Work in Poland"],
       ("Employer Permits", "Verified employers, contracts & salary checks before you pay."),
       ("Residence Guidance", "TRC and after-arrival steps explained clearly, honestly."))
poster("germany-study.png", "DE", "Study & Ausbildung",
       ["Study in Germany.", "Your Future Starts Here."], "Free Assessment",
       ["Everything You Need to", "Study in Germany"],
       ("APS + Blocked Account", "APS certificate and blocked-account guidance, end to end."),
       ("Ausbildung & Blue Card", "German language A2-B1 planning for real outcomes."))
poster("schengen-visit.png", "29", "Schengen Countries",
       ["Explore Europe.", "One Visa. 29 Countries."], "Plan My Trip",
       ["Everything You Need to", "Travel Europe Better"],
       ("Tourist Visits", "Itinerary, hotels, insurance & funds — complete filing help."),
       ("Family & Honeymoon", "France, Italy, Greece trips with interview preparation."))
poster("free-counseling.png", "FREE", "No Obligation",
       ["Free Counselling.", "Honest Guidance, Always."], "Book My Slot",
       ["Everything You Need to", "Decide Better"],
       ("Profile Check", "Education, experience & budget mapped to real options."),
       ("Transparent Fees", "Clear installments. No hidden charges. No false promises."))
poster("steps.png", "2026", "Start Today",
       ["Your Europe Visa", "Starts With One Message."], "Connect Now",
       ["Everything You Need,", "Step by Step"],
       ("1. Free Counseling Call", "Tell us your goal — we map country, cost & timeline."),
       ("2. File. Fly. Settle.", "Documents, filing, visa — then pre-departure support."))

# preview collage 3x2
files = ["brand-hero.png", "poland-work.png", "germany-study.png", "schengen-visit.png", "free-counseling.png", "steps.png"]
coll = Image.new("RGB", (1080, 902), WHITE)
for i, f in enumerate(files):
    t = Image.open(os.path.join(OUT, f)).resize((360, 451), Image.LANCZOS)
    coll.paste(t, ((i % 3)*360, (i//3)*451))
coll.save(os.path.join(OUT, "templates-preview.png"), optimize=True)
print("saved templates-preview.png")
