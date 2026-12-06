"""Small helpers over python-docx for the report (fields, captions, sections, tables)."""
from docx import Document
from docx.enum.section import WD_ORIENT, WD_SECTION
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor
from PIL import Image
import re
from docx.text.paragraph import Paragraph

BLUE = RGBColor(0x0B, 0x3D, 0x6E)
GREY = RGBColor(0x55, 0x5F, 0x6B)
BODY = "Cambria"
HEAD = "Calibri"
MONO = "Consolas"


def _el(tag, **attrs):
    e = OxmlElement(tag)
    for k, v in attrs.items():
        e.set(qn(k.replace("_", ":", 1)), v)
    return e


def set_font(style, name, size=None, bold=None, italic=None, color=None):
    style.font.name = name
    rpr = style.element.get_or_add_rPr()
    rf = rpr.find(qn("w:rFonts"))
    if rf is None:
        rf = _el("w:rFonts"); rpr.append(rf)
    for a in ("w:ascii", "w:hAnsi", "w:cs", "w:eastAsia"):
        rf.set(qn(a), name)
    if size: style.font.size = Pt(size)
    if bold is not None: style.font.bold = bold
    if italic is not None: style.font.italic = italic
    if color is not None: style.font.color.rgb = color


class Report:
    def __init__(self):
        d = self.doc = Document()
        sec = d.sections[0]
        sec.page_width, sec.page_height = Cm(21), Cm(29.7)
        sec.left_margin = sec.right_margin = Cm(2.5)
        sec.top_margin, sec.bottom_margin = Cm(2.4), Cm(2.4)
        st = d.styles
        set_font(st["Normal"], BODY, 11.5)
        pf = st["Normal"].paragraph_format
        pf.space_after = Pt(6); pf.line_spacing = 1.18
        for name, size, before, after in (("Heading 1", 20, 0, 14), ("Heading 2", 14.5, 16, 6), ("Heading 3", 12.5, 12, 4)):
            s = st[name]
            set_font(s, HEAD, size, bold=True, color=BLUE)
            s.paragraph_format.space_before = Pt(before); s.paragraph_format.space_after = Pt(after)
            s.paragraph_format.keep_with_next = True
        st["Heading 1"].paragraph_format.page_break_before = True
        cap = st["Caption"]
        set_font(cap, HEAD, 9.5, bold=False, italic=False, color=GREY)
        cap.paragraph_format.space_before = Pt(4); cap.paragraph_format.space_after = Pt(12)
        cap.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.CENTER
        for n in ("TOC 1", "TOC 2", "TOC 3", "Table of Figures"):
            try:
                s = st[n]
            except KeyError:
                s = st.add_style(n, 1)
            set_font(s, BODY, 11)
            s.paragraph_format.space_after = Pt(2)
        st["TOC 2"].paragraph_format.left_indent = Cm(0.6)
        st["TOC 3"].paragraph_format.left_indent = Cm(1.2)
        self.fig = 0
        self.tab = 0
        self.h = [0, 0, 0]
        self._footer(sec)
        sec.different_first_page_header_footer = True
        self.first_para = True

    # ---------- page furniture
    def _footer(self, sec, header_text="Jasmin Secret · 茉莉秘境 : rapport de projet"):
        sec.footer.is_linked_to_previous = False
        p = sec.footer.paragraphs[0]
        p.text = ""
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        self._field(p, "PAGE", size=10)
        sec.header.is_linked_to_previous = False
        hp = sec.header.paragraphs[0]
        hp.text = header_text
        hp.alignment = WD_ALIGN_PARAGRAPH.RIGHT
        for r in hp.runs:
            r.font.size = Pt(9); r.font.color.rgb = GREY; r.font.name = HEAD

    def _field(self, p, instr, size=None, result="1"):
        def run(child):
            r = p.add_run()
            if size: r.font.size = Pt(size)
            r._r.append(child)
            return r
        run(_el("w:fldChar", w_fldCharType="begin"))
        it = _el("w:instrText"); it.set(qn("xml:space"), "preserve"); it.text = f" {instr} "
        run(it)
        run(_el("w:fldChar", w_fldCharType="separate"))
        r = p.add_run(result)
        if size: r.font.size = Pt(size)
        run(_el("w:fldChar", w_fldCharType="end"))

    def pgnum(self, sec, fmt=None, start=None):
        pg = sec._sectPr.find(qn("w:pgNumType"))
        if pg is None:
            pg = _el("w:pgNumType"); sec._sectPr.append(pg)
        if fmt: pg.set(qn("w:fmt"), fmt)
        if start is not None: pg.set(qn("w:start"), str(start))

    def new_section(self, landscape=False, fmt=None, start=None):
        body = self.doc.element.body
        prev = body[-2] if len(body) >= 2 else None
        empty = prev is not None and prev.tag == qn("w:p") and prev.find(qn("w:pPr")) is not None and prev.find(qn("w:pPr")).find(qn("w:sectPr")) is not None and not "".join(prev.itertext()).strip() and fmt is None and start is None
        sec = self.doc.sections[-1] if empty else self.doc.add_section(WD_SECTION.NEW_PAGE)
        if landscape:
            sec.orientation = WD_ORIENT.LANDSCAPE
            sec.page_width, sec.page_height = Cm(29.7), Cm(21)
            sec.left_margin = sec.right_margin = Cm(2.0)
            sec.top_margin, sec.bottom_margin = Cm(2.0), Cm(2.0)
        else:
            sec.orientation = WD_ORIENT.PORTRAIT
            sec.page_width, sec.page_height = Cm(21), Cm(29.7)
            sec.left_margin = sec.right_margin = Cm(2.5)
            sec.top_margin, sec.bottom_margin = Cm(2.4), Cm(2.4)
        sec.footer.is_linked_to_previous = True
        sec.header.is_linked_to_previous = True
        pg = sec._sectPr.find(qn("w:pgNumType"))
        if pg is not None and start is None and pg.get(qn("w:start")) is not None: del pg.attrib[qn("w:start")]
        if fmt or start is not None: self.pgnum(sec, fmt, start)
        return sec

    # ---------- text
    def _runs(self, p, text, size=None, color=None):
        """**bold** and *italic* and `code` inline markup."""
        for part in re.split(r"(\*\*.+?\*\*|\*.+?\*|`.+?`)", text):
            if not part: continue
            if part.startswith("**"): r = p.add_run(part[2:-2]); r.italic = True
            elif part.startswith("`"): r = p.add_run(part[1:-1]); r.font.name = MONO; r.font.size = Pt((size or 11.5) - 1.5)
            elif part.startswith("*"): r = p.add_run(part[1:-1]); r.italic = True
            else: r = p.add_run(part)
            if size and not part.startswith("`"): r.font.size = Pt(size)
            if color is not None: r.font.color.rgb = color

    def p(self, text, align="justify", indent=False, keep=False, size=None):
        para = self.doc.add_paragraph()
        para.alignment = {"justify": WD_ALIGN_PARAGRAPH.JUSTIFY, "left": WD_ALIGN_PARAGRAPH.LEFT, "center": WD_ALIGN_PARAGRAPH.CENTER}[align]
        if indent: para.paragraph_format.first_line_indent = Cm(0.7)
        if keep: para.paragraph_format.keep_with_next = True
        self._runs(para, text, size)
        return para

    def bullets(self, items, style="List Bullet"):
        for t in items:
            para = self.doc.add_paragraph(style=style)
            para.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
            para.paragraph_format.space_after = Pt(3)
            self._runs(para, t)

    def numbered(self, items):
        self.bullets(items, "List Number")

    def heading(self, level, text, numbered=True):
        if numbered and level == 1:
            self.h = [self.h[0] + 1, 0, 0]; label = f"Chapitre {self.h[0]} – {text}"
        elif numbered and level == 2:
            self.h[1] += 1; self.h[2] = 0; label = f"{self.h[0]}.{self.h[1]} {text}"
        elif numbered and level == 3:
            self.h[2] += 1; label = f"{self.h[0]}.{self.h[1]}.{self.h[2]} {text}"
        else:
            label = text
        return self.doc.add_heading(label.replace("`", ""), level)

    def h1(self, t, numbered=True): return self.heading(1, t, numbered)
    def h2(self, t): return self.heading(2, t)
    def h3(self, t): return self.heading(3, t)

    # ---------- captions
    def caption(self, kind, text):
        para = self.doc.add_paragraph(style="Caption")
        r = para.add_run(f"{kind} ")
        self._field(para, f"SEQ {kind} \\* ARABIC", result=str(self.fig if kind == "Figure" else self.tab))
        para.add_run(f" – {text}")
        return para

    def figure(self, path, caption, width_cm=16.0, max_h_cm=None):
        self.fig += 1
        im = Image.open(path)
        w, h = im.size
        wcm = width_cm
        if max_h_cm and wcm * h / w > max_h_cm:
            wcm = max_h_cm * w / h
        para = self.doc.add_paragraph()
        para.alignment = WD_ALIGN_PARAGRAPH.CENTER
        para.paragraph_format.keep_with_next = True
        para.paragraph_format.space_before = Pt(6)
        para.add_run().add_picture(path, width=Cm(wcm))
        self.caption("Figure", caption)

    def wide_figure(self, path, caption, after=()):
        """Figure on a landscape page with the headings and the paragraph just above it (and optional text below), then back to portrait."""
        body = self.doc.element.body
        moved, chars, paras = [], 0, 0
        for el in reversed([e for e in body if e.tag == qn("w:p")][-4:]):
            par = Paragraph(el, self.doc._body)
            name = par.style.name if par.style is not None else ""
            if name in ("Heading 2", "Heading 3") and par.text.strip():
                moved.insert(0, el); body.remove(el)
            elif name == "Normal" and par.text.strip() and paras == 0 and len(par.text) < 700 and not par._p.xpath(".//w:sectPr"):
                moved.insert(0, el); body.remove(el); paras += 1; chars += len(par.text)
            else:
                break
        chars += sum(len(t) for t in after)
        self.new_section(landscape=True)
        for el in moved: body[-1].addprevious(el)
        nh = sum(1 for e in moved if Paragraph(e, self.doc._body).style.name.startswith("Heading"))
        h = 15.6 - 0.9 * nh - chars / 115 * 0.52 - 0.35 * (paras + len(after))
        self.figure(path, caption, width_cm=24.5, max_h_cm=h)
        for t in after: self.p(t)
        self.new_section(landscape=False)

    def table(self, caption, header, rows, widths=None, size=9.5, align=None):
        if caption is not None:
            self.tab += 1
            cap = self.caption("Tableau", caption)
            cap.paragraph_format.keep_with_next = True
            cap.alignment = WD_ALIGN_PARAGRAPH.LEFT
        t = self.doc.add_table(rows=1, cols=len(header))
        t.alignment = WD_TABLE_ALIGNMENT.CENTER
        t.autofit = False
        tblPr = t._tbl.tblPr
        borders = _el("w:tblBorders")
        for edge in ("top", "left", "bottom", "right", "insideH", "insideV"):
            borders.append(_el(f"w:{edge}", w_val="single", w_sz="4", w_space="0", w_color="9FB3C8"))
        tblPr.append(borders)
        for i, htext in enumerate(header):
            c = t.rows[0].cells[i]
            c.text = ""
            self._cell(c, htext, size, bold=True)
            self._shade(c, "DCE8F5")
        trPr = t.rows[0]._tr.get_or_add_trPr(); trPr.append(_el("w:tblHeader"))
        for row in rows:
            cells = t.add_row().cells
            for i, txt in enumerate(row):
                cells[i].text = ""
                self._cell(cells[i], str(txt), size)
        for row in t.rows:
            trPr = row._tr.get_or_add_trPr(); trPr.append(_el("w:cantSplit"))
            if widths:
                for i, w in enumerate(widths): row.cells[i].width = Cm(w)
        self.doc.add_paragraph().paragraph_format.space_after = Pt(4)
        return t

    def _cell(self, cell, text, size, bold=False):
        para = cell.paragraphs[0]
        para.paragraph_format.space_after = Pt(1); para.paragraph_format.space_before = Pt(1)
        para.paragraph_format.line_spacing = 1.05
        para.alignment = WD_ALIGN_PARAGRAPH.LEFT
        lines = text.split("\n")
        for k, line in enumerate(lines):
            if k: para = cell.add_paragraph(); para.paragraph_format.space_after = Pt(1); para.paragraph_format.line_spacing = 1.05
            if bold:
                r = para.add_run(line); r.bold = True; r.font.size = Pt(size); r.font.name = HEAD
            else:
                self._runs(para, line, size)

    def _shade(self, cell, color):
        tcPr = cell._tc.get_or_add_tcPr()
        tcPr.append(_el("w:shd", w_val="clear", w_color="auto", w_fill=color))

    def code(self, text, caption=None):
        if caption:
            self.tab += 0
        for line in text.strip("\n").split("\n"):
            para = self.doc.add_paragraph()
            para.paragraph_format.space_after = Pt(0); para.paragraph_format.line_spacing = 1.0
            para.paragraph_format.left_indent = Cm(0.3)
            r = para.add_run(line if line else " "); r.font.name = MONO; r.font.size = Pt(8.5)
            rpr = r._r.get_or_add_rPr(); rpr.append(_el("w:rFonts", w_ascii=MONO, w_hAnsi=MONO, w_cs=MONO))
            ppr = para._p.get_or_add_pPr(); ppr.append(_el("w:shd", w_val="clear", w_color="auto", w_fill="F4F7FB"))
            para.paragraph_format.keep_together = True
        self.doc.add_paragraph().paragraph_format.space_after = Pt(4)

    def toc(self, instr):
        para = self.doc.add_paragraph()
        self._field(para, instr, result="(Mettre à jour le champ : clic droit, Mettre à jour)")
        return para

    def page_break(self):
        self.doc.add_paragraph().add_run().add_break(WD_BREAK.PAGE)

    def save(self, path):
        self.doc.save(path)
