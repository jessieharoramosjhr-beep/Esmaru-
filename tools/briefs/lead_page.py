"""Lead every production brief with a dated update page, in the briefs' own design.

Jessie, 22 Dec 2026: "Any work that you're doing needs to be updated in all of the briefs." Each brief opens with the
current direction and keeps its earlier editions behind it (docs/briefs/README.txt). This tool adds one update to all of
them from a JSON file (tools/briefs/update-YYYY-MM-DD.json):

- PDF briefs: one or more leading pages drawn like the existing ones (dark teal band, gold label, serif title, rust
  headings, DejaVu Sans body, "Current direction / Earlier editions follow for reference" at the foot), put in front of
  the existing pages. A screenshots brief gets a page of captioned images instead.
- Word briefs: a leading section (Heading 1 title, bold subheads, body paragraphs, a closing note, an optional image),
  and the old first heading starts on a new page. "fixes" correct out-of-date paragraphs in place.

It runs once per update: a brief that already opens with the update's title is left alone.
Run from the repository root:  python3 tools/briefs/lead_page.py tools/briefs/update-2026-12-22.json
"""
import copy, io, json, os, sys
from docx import Document
from docx.shared import Cm
from docx.oxml.ns import qn
from pypdf import PdfReader, PdfWriter
from reportlab.lib.pagesizes import A4
from reportlab.lib.colors import HexColor
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.utils import ImageReader
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import BaseDocTemplate, Frame, PageTemplate, Paragraph, Spacer, KeepTogether

ROOT = os.getcwd()
BRIEFS = os.environ.get('BRIEFS_DIR') or os.path.join(ROOT, 'docs', 'briefs')   # BRIEFS_DIR: try it on copies first
FONTS = '/usr/share/fonts/truetype/dejavu/'
for name, file in [('DejaVuSans', 'DejaVuSans.ttf'), ('DejaVuSans-Bold', 'DejaVuSans-Bold.ttf'), ('DejaVuSerif', 'DejaVuSerif.ttf')]:
    pdfmetrics.registerFont(TTFont(name, FONTS + file))
# The colours of the existing leading pages (sampled from the 19 Dec PDFs).
TEAL, GOLD, CREAM, RUST, INK, RULE, GREY = (HexColor(c) for c in ('#153536', '#e5bc79', '#fff8e8', '#854621', '#2b2f30', '#c9a46a', '#555b5d'))
W, H = A4
BAND = 120
esc = lambda t: t.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')


def chrome(upd, title):
    def draw(c, doc):
        c.saveState()
        c.setFillColor(TEAL); c.rect(0, H - BAND, W, BAND, stroke=0, fill=1)
        c.setFillColor(GOLD); c.setFont('DejaVuSans-Bold', 7.2); c.drawString(48, H - 46, upd['label'])
        size = min(22, 22 * (W - 96) / pdfmetrics.stringWidth(title, 'DejaVuSerif', 22))   # a long title gets smaller, never off the page
        c.setFillColor(CREAM); c.setFont('DejaVuSerif', size); c.drawString(48, H - 86, title)
        c.setStrokeColor(RULE); c.setLineWidth(.7); c.line(48, 52, W - 48, 52)
        c.setFillColor(GREY); c.setFont('DejaVuSans', 6.8); c.drawString(48, 38, upd['footer'])
        c.restoreState()
    return draw


def lead_pdf(upd, b):
    buf = io.BytesIO()
    doc = BaseDocTemplate(buf, pagesize=A4, leftMargin=48, rightMargin=48, topMargin=BAND + 30, bottomMargin=70)
    doc.addPageTemplates([PageTemplate(frames=[Frame(48, 70, W - 96, H - BAND - 100, id='f', leftPadding=0, rightPadding=0)], onPage=chrome(upd, b['title']))])
    head = ParagraphStyle('h', fontName='DejaVuSans-Bold', fontSize=10, leading=14, textColor=RUST, spaceBefore=10, spaceAfter=3)
    body = ParagraphStyle('b', fontName='DejaVuSans', fontSize=8.6, leading=12.6, textColor=INK, spaceAfter=4)
    cap = ParagraphStyle('c', fontName='DejaVuSans', fontSize=7.6, leading=10, textColor=GREY, spaceAfter=10)
    story = []
    for h, t, *rest in b.get('sections', []):
        story.append(KeepTogether([Paragraph(esc(h), head), Paragraph(esc(t), body)]))
    if b.get('images'):
        from reportlab.platypus import Image as RLImage, Table, TableStyle
        cells, row = [], []
        cw = (W - 96 - 12) / 2
        for path, caption in b['images']:
            full = os.path.join(ROOT, path)
            if not os.path.exists(full): continue
            iw, ih = ImageReader(full).getSize(); h = cw * ih / iw
            row.append([RLImage(full, width=cw, height=h), Paragraph(esc(caption), cap)])
            if len(row) == 2: cells.append(row); row = []
        if row: cells.append(row + [''])
        t = Table(cells, colWidths=[cw + 6, cw + 6]); t.setStyle(TableStyle([('VALIGN', (0, 0), (-1, -1), 'TOP'), ('LEFTPADDING', (0, 0), (-1, -1), 0)]))
        story.append(t)
    doc.build(story)
    return buf.getvalue()


def update_pdf(upd, name, b):
    path = os.path.join(BRIEFS, name)
    old = PdfReader(path)
    first = old.pages[0].extract_text() or ''
    if b['title'] in first and upd['label'].split('•')[0].split('/')[-1].strip() in first.replace('\n', ' '):
        return 'already led by this update'
    lead = PdfReader(io.BytesIO(lead_pdf(upd, b)))
    out = PdfWriter()
    for p in lead.pages: out.add_page(p)
    for p in old.pages: out.add_page(p)
    if old.metadata: out.add_metadata({k: v for k, v in old.metadata.items() if isinstance(v, str)})
    with open(path, 'wb') as f: out.write(f)
    return '%d page(s) added in front of %d' % (len(lead.pages), len(old.pages))


def update_docx(upd, name, b):
    path = os.path.join(BRIEFS, name)
    d = Document(path)
    P = d.paragraphs
    if P and P[0].text.strip() == b['title']:
        return 'already led by this update'
    first = P[0]
    # templates from the current leading section: Heading 1, a bold subhead, a body paragraph, the closing note
    heading = next(p for p in P if p.style.name == 'Heading 1')
    sub = next(p for p in P[:20] if p.runs and p.runs[0].bold and p.style.name == 'Normal')
    body = next(p for p in P[:20] if p.style.name == 'Normal' and p._p.find(qn('w:pPr')) is not None and not (p.runs and p.runs[0].bold))
    # The note is a text paragraph, never a picture (both fixes from the 22 Dec sessions, kept together).
    words = lambda p: p._p.find('.//' + qn('w:drawing')) is None and any(r.text.strip() for r in p.runs)
    note = next(p for p in P[:80] if p.style.name == 'Normal' and p._p.find(qn('w:pPr')) is None and p.runs and not p.runs[0].bold and words(p))

    def clone(tpl, text):
        el = copy.deepcopy(tpl._p)
        ppr = el.find(qn('w:pPr'))
        if ppr is not None:
            for pb in ppr.findall(qn('w:pageBreakBefore')): ppr.remove(pb)
        rs = el.findall(qn('w:r'))
        keep = next((r for r in rs if r.find(qn('w:t')) is not None), rs[0])   # the first run that carries text
        for r in rs:
            if r is not keep: el.remove(r)
        for t in keep.findall(qn('w:t'))[1:]: keep.remove(t)
        t = keep.find(qn('w:t'))
        if t is None: t = keep.makeelement(qn('w:t'), {}); keep.append(t)
        t.text = text; t.set('{http://www.w3.org/XML/1998/namespace}space', 'preserve')
        return el

    def keep_next(el):                  # a subhead never ends a page on its own
        ppr = el.find(qn('w:pPr'))
        if ppr is None:
            ppr = el.makeelement(qn('w:pPr'), {}); el.insert(0, ppr)
        if ppr.find(qn('w:keepNext')) is None:
            ppr.append(ppr.makeelement(qn('w:keepNext'), {}))
        return el

    new = [clone(heading, b['title'])]
    for h, t, *img in b['sections']:
        new.append(keep_next(clone(sub, h))); new.append(clone(body, t))
        if img:
            pic = d.add_paragraph(); pic.add_run().add_picture(os.path.join(ROOT, img[0]), width=Cm(15))
            new.append(pic._p)          # moved from the end of the document to here
    new.append(clone(note, b.get('closing') or upd['closing']))
    for el in new: first._p.addprevious(el)
    # the old leading page now starts on a new page, as every later section does
    ppr = first._p.get_or_add_pPr()
    if ppr.find(qn('w:pageBreakBefore')) is None:
        pb = ppr.makeelement(qn('w:pageBreakBefore'), {}); ppr.insert(1 if ppr.find(qn('w:pStyle')) is not None else 0, pb)
    fixed = 0
    for fx in b.get('fixes', []):
        old, rep, how = (fx + ['whole'])[:3]
        for p in list(d.paragraphs) + [q for t in d.tables for row in t.rows for c in row.cells for q in c.paragraphs]:      # the tables too
            if old in p.text and p._p not in new:
                if how == 'part':
                    for r in p.runs:
                        if old in r.text: r.text = r.text.replace(old, rep); fixed += 1
                else:
                    for r in p.runs[1:]: r.text = ''
                    p.runs[0].text = rep; fixed += 1
                break
    d.save(path)
    return 'section added; %d fix(es)' % fixed


def main(update_file):
    upd = json.load(open(update_file, encoding='utf-8'))
    for name, b in upd['briefs'].items():
        res = update_docx(upd, name, b) if name.endswith('.docx') else update_pdf(upd, name, b)
        print('%-52s %s' % (name, res))


if __name__ == '__main__':
    main(sys.argv[1])
