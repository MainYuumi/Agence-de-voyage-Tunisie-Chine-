from docx import Document
from docx.shared import Pt, Cm, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from deck_data import SLIDES, QA
INK = RGBColor(0x0B, 0x3D, 0x6E)
d = Document()
s = d.sections[0]; s.page_width, s.page_height = Cm(21), Cm(29.7); s.left_margin = s.right_margin = Cm(2.5); s.top_margin = s.bottom_margin = Cm(2.3)
st = d.styles["Normal"]; st.font.name = "Cambria"; st.font.size = Pt(12); st.paragraph_format.space_after = Pt(6); st.paragraph_format.line_spacing = 1.25
for n, sz in (("Title", 24), ("Heading 1", 16), ("Heading 2", 13)):
    h = d.styles[n]; h.font.name = "Calibri"; h.font.size = Pt(sz); h.font.bold = n != "Title"; h.font.color.rgb = INK
total = sum(x[1] for x in SLIDES); words = sum(len(x[4].split()) for x in SLIDES)
d.add_paragraph("Discours de soutenance : Jasmin Secret · 茉莉秘境", style="Title")
d.add_paragraph(f"Yasmine Dhaou, décembre 2026. Durée visée : {total // 60} minutes, {words} mots environ, soit un débit de {round(words / total * 60)} mots par minute. Le texte suit les 15 diapositives ; la durée de chaque partie est indiquée et le temps cumulé permet de se repérer.")
d.add_heading("Texte de la présentation", level=1)
t = 0
for i, (k, sec, title, lines, sp) in enumerate(SLIDES, 1):
    d.add_heading(f"Diapositive {i} : {title}", level=2)
    m1, m2 = divmod(t, 60); t += sec; e1, e2 = divmod(t, 60)
    p = d.add_paragraph(); r = p.add_run(f"Durée : {sec} s (de {m1}:{m2:02d} à {e1}:{e2:02d})"); r.italic = True; r.font.size = Pt(10.5)
    p.paragraph_format.keep_with_next = True
    d.add_paragraph(sp)
d.add_page_break()
d.add_heading("Questions probables du jury", level=1)
d.add_paragraph("Réponses courtes, à dire en deux ou trois phrases. Les chiffres viennent du rapport et du dépôt.")
for i, (q, a) in enumerate(QA, 1):
    p = d.add_paragraph(); r = p.add_run(f"{i}. {q}"); r.bold = True; p.paragraph_format.keep_with_next = True; p.paragraph_format.space_after = Pt(2)
    d.add_paragraph(a)
import os
d.save(os.path.join(os.path.dirname(os.path.abspath(__file__)), "speech.docx"))
