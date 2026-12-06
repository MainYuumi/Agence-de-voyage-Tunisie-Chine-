"""Soutenance : 15 diapositives, identité du site (crème, bleus, serif). Textes et notes depuis deck_data.py."""
import os
from PIL import Image
from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE
from deck_data import SLIDES

HERE = os.path.dirname(os.path.abspath(__file__))
SH, UML = os.path.join(HERE, "shots"), os.path.join(HERE, "uml")
CREAM, INK, BLUE, TEXT, MUTED, SOFT = RGBColor(0xFB, 0xF1, 0xE6), RGBColor(0x0B, 0x3D, 0x6E), RGBColor(0x0F, 0x5B, 0xA7), RGBColor(0x22, 0x2B, 0x38), RGBColor(0x55, 0x5E, 0x6B), RGBColor(0xFF, 0xFB, 0xF5)
SERIF, SANS = "Instrument Serif", "Manrope"
W, H = 13.333, 7.5

prs = Presentation()
prs.slide_width, prs.slide_height = Inches(W), Inches(H)
BLANK = prs.slide_layouts[6]


def text(slide, x, y, w, h, lines, size=20, font=SANS, color=TEXT, bold=False, align=PP_ALIGN.LEFT, anchor=MSO_ANCHOR.TOP, space=10, italic=False):
    tb = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    tf = tb.text_frame
    tf.word_wrap = True
    tf.vertical_anchor = anchor
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
    for i, l in enumerate(lines if isinstance(lines, list) else [lines]):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.alignment = align
        p.space_after = Pt(space)
        r = p.add_run()
        r.text = l
        r.font.size, r.font.name, r.font.bold, r.font.italic = Pt(size), font, bold, italic
        r.font.color.rgb = color
    return tb


def rule(slide, x, y, w, color=BLUE, weight=1.5):
    ln = slide.shapes.add_connector(1, Inches(x), Inches(y), Inches(x + w), Inches(y))
    ln.line.color.rgb = color
    ln.line.width = Pt(weight)


def picture(slide, path, x, y, w, h, border=True, align="center"):
    iw, ih = Image.open(path).size
    r = min(w / iw, h / ih)
    pw, ph = iw * r, ih * r
    px = x + (w - pw) / 2 if align == "center" else x
    py = y + (h - ph) / 2
    pic = slide.shapes.add_picture(path, Inches(px), Inches(py), Inches(pw), Inches(ph))
    if border:
        pic.line.color.rgb = INK
        pic.line.width = Pt(1)
    return pic


def base(n, key, title, lines, speech, title_size=30, title_w=11.6):
    s = prs.slides.add_slide(BLANK)
    bg = s.background.fill
    bg.solid()
    bg.fore_color.rgb = CREAM
    text(s, 0.7, 0.4, title_w, 1.3, title, size=(27 if len(title) > 62 else title_size), font=SERIF, color=INK, anchor=MSO_ANCHOR.TOP)
    rule(s, 0.7, 1.78, 1.2)
    text(s, 12.2, 7.0, 0.6, 0.3, str(n), size=11, color=MUTED, align=PP_ALIGN.RIGHT)
    s.notes_slide.notes_text_frame.text = speech
    return s


def body(s, lines, x=0.7, y=2.15, w=5.2, size=22, space=16):
    text(s, x, y, w, 4.5, lines, size=size, space=space)


data = {k: (t, l, sp) for k, _, t, l, sp in SLIDES}
n = 0


def new(key, **kw):
    global n
    n += 1
    t, l, sp = data[key]
    return base(n, key, t, l, sp, **kw), l


# 1 titre
n += 1
t, l, sp = data["titre"]
s = prs.slides.add_slide(BLANK)
s.background.fill.solid(); s.background.fill.fore_color.rgb = CREAM
text(s, 0.7, 1.5, 6.0, 0.4, "Rapport de projet · Soutenance", size=14, color=MUTED)
text(s, 0.7, 2.0, 6.0, 2.4, ["Jasmin Secret", "茉莉秘境"], size=54, font=SERIF, color=INK, space=0)
rule(s, 0.7, 4.35, 1.2)
text(s, 0.7, 4.6, 5.8, 1.0, l[0], size=20)
text(s, 0.7, 5.7, 5.8, 0.5, l[1], size=16, color=MUTED)
picture(s, os.path.join(SH, "trois-tunisie.png"), 6.9, 1.2, 5.8, 5.2)
s.notes_slide.notes_text_frame.text = sp

# 2 contexte
s, l = new("contexte")
text(s, 0.7, 2.3, 5.4, 1.2, "2017", size=66, font=SERIF, color=INK, space=0)
text(s, 0.7, 3.5, 5.4, 0.8, "groupes chinois exemptés de visa", size=20)
text(s, 6.8, 2.3, 5.4, 1.2, "2023", size=66, font=SERIF, color=INK, space=0)
text(s, 6.8, 3.5, 5.4, 0.8, "voyageurs individuels exemptés", size=20)
rule(s, 0.7, 4.9, 11.9, color=INK, weight=0.75)
text(s, 0.7, 5.15, 11.9, 1.2, l[1], size=26, font=SERIF, color=INK)

# 3 concept
s, l = new("concept")
body(s, [l[0], l[1]], w=4.6, size=22)
picture(s, os.path.join(SH, "trois-tunisie.png"), 5.6, 2.0, 7.1, 4.7)

# 4 cible
s, l = new("cible")
body(s, l, w=5.4, size=21)
picture(s, os.path.join(SH, "home-zh.png"), 6.4, 2.0, 6.3, 4.7)

# 5 cas
s, l = new("cas")
picture(s, os.path.join(UML, "usecase-global.png"), 0.7, 1.95, 7.0, 5.0, border=False)
body(s, l, x=8.1, y=2.4, w=4.6, size=20)

# 6 archi
s, l = new("archi", title_w=11.6)
picture(s, os.path.join(UML, "deployment.png"), 0.7, 1.95, 11.9, 4.6, border=False)
text(s, 0.7, 6.65, 10.5, 0.4, l[0] + " " + l[1], size=14, color=MUTED)

# 7 donnees
s, l = new("donnees")
picture(s, os.path.join(UML, "classes-comptes.png"), 0.7, 1.95, 7.4, 4.9, border=False)
body(s, l, x=8.5, y=2.4, w=4.2, size=20)

# 8 paiement
s, l = new("paiement")
picture(s, os.path.join(UML, "seq-paiement.png"), 0.7, 1.9, 6.4, 5.1, border=False)
body(s, l, x=7.6, y=2.4, w=5.1, size=21)

# 9 securite
s, l = new("securite")
body(s, l, w=5.4, size=22)
picture(s, os.path.join(SH, "email-code-admin.png"), 6.9, 1.95, 5.8, 4.9)

# 10 ia
s, l = new("ia")
picture(s, os.path.join(SH, "composeur.png"), 0.7, 2.0, 5.9, 3.7)
picture(s, os.path.join(SH, "recherche-photo.png"), 6.8, 2.0, 5.9, 3.7)
text(s, 0.7, 5.95, 5.9, 0.8, l[0], size=16, color=MUTED)
text(s, 6.8, 5.95, 5.9, 0.8, l[1], size=16, color=MUTED)

# 11 demo
s, l = new("demo")
for i, (nm, cap) in enumerate([("fiche-circuit", "Fiche d’un circuit"), ("compte", "Espace client"), ("admin-tableau", "Tableau de bord")]):
    x = 0.7 + i * 4.05
    picture(s, os.path.join(SH, nm + ".png"), x, 2.1, 3.85, 3.5)
    text(s, x, 5.85, 3.85, 0.5, cap, size=16, color=MUTED)

# 12 qualité
s, l = new("qualite")
for i, (big, cap) in enumerate([("186", "tests unitaires"), ("34", "parcours de bout en bout"), ("47 → 67", "score mobile de l’accueil")]):
    x = 0.7 + i * 4.1
    text(s, x, 2.4, 3.9, 1.4, big, size=60, font=SERIF, color=INK, space=0)
    text(s, x, 3.9, 3.6, 1.0, cap, size=18)
rule(s, 0.7, 5.2, 11.9, color=INK, weight=0.75)
text(s, 0.7, 5.45, 11.9, 0.8, l[1], size=22, font=SERIF, color=INK)

# 13 limites
s, l = new("limites")
text(s, 0.7, 2.35, 11.4, 1.0, l[0], size=26, font=SERIF, color=INK)
text(s, 0.7, 3.55, 11.4, 1.0, l[1], size=26, font=SERIF, color=INK)

# 14 perspectives
s, l = new("perspectives")
text(s, 0.7, 2.4, 5.6, 3.0, l, size=24, space=22)
picture(s, os.path.join(SH, "mobile-home.png"), 9.6, 1.9, 3.1, 5.0)

# 15 merci
n += 1
t, l, sp = data["merci"]
s = prs.slides.add_slide(BLANK)
s.background.fill.solid(); s.background.fill.fore_color.rgb = CREAM
text(s, 0.7, 2.6, 11.9, 1.4, t, size=54, font=SERIF, color=INK, align=PP_ALIGN.CENTER)
rule(s, 6.17, 4.2, 1.0)
text(s, 0.7, 4.5, 11.9, 0.5, l[0], size=20, color=BLUE, align=PP_ALIGN.CENTER)
s.notes_slide.notes_text_frame.text = sp

out = os.path.join(HERE, "..", "Soutenance_Jasmin_Secret.pptx")
prs.save(out)
print("saved", os.path.abspath(out), len(prs.slides._sldIdLst), "slides")
