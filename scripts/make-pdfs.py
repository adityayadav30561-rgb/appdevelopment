"""Builds the sample study PDFs from src/data/syllabus.json, plus page previews for the in-app viewer.

    python3 scripts/make-pdfs.py

Writes public/pdfs/<name>.pdf, public/pdfs/pages/<name>-<n>.jpg and src/data/pdfPages.json.
Needs reportlab and pdftoppm (poppler-utils).
"""
import json
import os
import subprocess
from pathlib import Path

from reportlab.lib.colors import HexColor
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import KeepTogether, ListFlowable, ListItem, PageBreak, Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "pdfs"
PAGES = OUT / "pages"
OLIVE = HexColor("#232C19")
BRASS = HexColor("#B88A2C")
INK = HexColor("#1A1E15")
MUTED = HexColor("#5E6553")

H1 = ParagraphStyle("h1", fontName="Helvetica-Bold", fontSize=22, leading=27, textColor=OLIVE, spaceAfter=4)
KICK = ParagraphStyle("kick", fontName="Helvetica-Bold", fontSize=9, leading=12, textColor=BRASS, spaceAfter=2)
H2 = ParagraphStyle("h2", fontName="Helvetica-Bold", fontSize=14, leading=18, textColor=OLIVE, spaceBefore=12, spaceAfter=6)
BODY = ParagraphStyle("body", fontName="Helvetica", fontSize=10.5, leading=15, textColor=INK, alignment=TA_LEFT)
SMALL = ParagraphStyle("small", fontName="Helvetica", fontSize=9, leading=12, textColor=MUTED)


def frame(title):
    def draw(canvas, doc):
        w, h = A4
        canvas.saveState()
        canvas.setFillColor(OLIVE)
        canvas.rect(0, h - 14 * mm, w, 14 * mm, stroke=0, fill=1)
        canvas.setFillColor(HexColor("#E0B84E"))
        canvas.setFont("Helvetica-Bold", 10)
        canvas.drawString(18 * mm, h - 9 * mm, "VARDI  ·  CAPF AC")
        canvas.setFillColor(HexColor("#FFFFFF"))
        canvas.setFont("Helvetica", 9)
        canvas.drawRightString(w - 18 * mm, h - 9 * mm, title)
        canvas.setFillColor(MUTED)
        canvas.setFont("Helvetica", 8)
        canvas.drawString(18 * mm, 10 * mm, "Sample study material for the Vardi demo")
        canvas.drawRightString(w - 18 * mm, 10 * mm, f"Page {doc.page}")
        canvas.restoreState()

    return draw


def bullets(items):
    return ListFlowable([ListItem(Paragraph(t, BODY), leftIndent=12, value="\u2022") for t in items], bulletType="bullet", start="\u2022", bulletFontName="Helvetica", leftIndent=12, bulletFontSize=10)


def ruled(n):
    t = Table([[""]] * n, colWidths=[174 * mm], rowHeights=[9 * mm] * n)
    t.setStyle(TableStyle([("LINEBELOW", (0, 0), (-1, -1), 0.4, HexColor("#C9CBBF"))]))
    return t


def build(name, title, story):
    path = OUT / f"{name}.pdf"
    doc = SimpleDocTemplate(str(path), pagesize=A4, leftMargin=18 * mm, rightMargin=18 * mm, topMargin=24 * mm, bottomMargin=20 * mm, title=title, author="Vardi")
    doc.build(story, onFirstPage=frame(title), onLaterPages=frame(title))
    for old in PAGES.glob(f"{name}-*.jpg"):
        old.unlink()
    subprocess.run(["pdftoppm", "-jpeg", "-jpegopt", "quality=72", "-r", "110", str(path), str(PAGES / name)], check=True)
    # pdftoppm names pages name-1.jpg or name-01.jpg depending on the count: normalise.
    pages = sorted(PAGES.glob(f"{name}-*.jpg"), key=lambda p: int(p.stem.rsplit("-", 1)[1]))
    for i, p in enumerate(pages, 1):
        p.rename(PAGES / f"{name}-{i}.jpg")
    return len(pages)


def main():
    data = json.loads((ROOT / "src" / "data" / "syllabus.json").read_text())
    OUT.mkdir(parents=True, exist_ok=True)
    PAGES.mkdir(parents=True, exist_ok=True)
    counts = {}
    for s in data["subjects"]:
        lectures = s["lectures"]

        # Complete subject notes.
        story = [Paragraph(f"{s['paper'].upper()}  ·  COMPLETE NOTES", KICK), Paragraph(s["name"], H1),
                 Paragraph(f"Everything in the {s['name']} lectures in one place: {len(lectures)} chapters, key facts and a revision table.", BODY), Spacer(1, 8)]
        for i, lec in enumerate(lectures, 1):
            story += [Paragraph(f"Chapter {i}. {lec['title']}", H2), bullets(lec["notes"]), Spacer(1, 4),
                      Paragraph("<b>Exam tip:</b> questions on this chapter are usually direct facts. Revise the bullet points above the night before.", SMALL)]
        story += [PageBreak(), Paragraph("Revision table", H2)]
        rows = [["Chapter", "Remember"]] + [[Paragraph(l["title"], BODY), Paragraph(l["notes"][0], BODY)] for l in lectures]
        t = Table(rows, colWidths=[55 * mm, 119 * mm])
        t.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, 0), OLIVE), ("TEXTCOLOR", (0, 0), (-1, 0), HexColor("#FFFFFF")), ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                               ("GRID", (0, 0), (-1, -1), 0.4, HexColor("#C9CBBF")), ("VALIGN", (0, 0), (-1, -1), "TOP"), ("ROWBACKGROUNDS", (0, 1), (-1, -1), [HexColor("#FFFFFF"), HexColor("#F3F1EA")])]))
        story.append(t)
        counts[f"{s['id']}-notes"] = build(f"{s['id']}-notes", f"{s['name']}: complete notes", story)

        # One-page revision sheet.
        story = [Paragraph(f"{s['paper'].upper()}  ·  REVISION SHEET", KICK), Paragraph(f"{s['name']} in one page", H1), Spacer(1, 6)]
        for lec in lectures:
            story.append(KeepTogether([Paragraph(lec["title"], ParagraphStyle("h3", parent=H2, fontSize=12, spaceBefore=8, spaceAfter=3)), bullets(lec["notes"][:2])]))
        counts[f"{s['id']}-revision"] = build(f"{s['id']}-revision", f"{s['name']}: revision sheet", story)

        # One PDF per lecture.
        for i, lec in enumerate(lectures, 1):
            name = f"{s['id']}-{i}"
            story = [Paragraph(f"{s['name'].upper()}  ·  LECTURE {i}", KICK), Paragraph(lec["title"], H1),
                     Paragraph(f"Lecture notes · {lec['mins']} min video", SMALL), Spacer(1, 6), Paragraph("Key notes", H2), bullets(lec["notes"]),
                     Paragraph("My notes", H2), ruled(12)]
            counts[name] = build(name, lec["title"], story)

    # Test series (Genesis Batch): question paper, then the answer key with explanations.
    bank = json.loads((ROOT / "src" / "data" / "testbank.json").read_text())
    names = {s["id"]: s["name"] for s in data["subjects"]}
    mk = bank["marking"]
    for t in bank["tests"]:
        qs = [bank["questions"][qid] for qid in t["questions"]]
        name = t["id"]
        story = [Paragraph("GENESIS BATCH  ·  TEST SERIES", KICK), Paragraph(t["title"], H1),
                 Paragraph(f"{len(qs)} questions · {t['mins']} minutes · {len(qs) * mk['correct']} marks · +{mk['correct']} for a right answer, "
                           f"{mk['wrong']} for a wrong one, 0 if left blank", SMALL), Spacer(1, 8)]
        section = None
        for i, q in enumerate(qs, 1):
            block = []
            if t["kind"] == "full" and q["subject"] != section:
                section = q["subject"]
                block.append(Paragraph(f"Section: {names[section]}", H2))
            opts = "<br/>".join(f"({'abcd'[k]}) {o}" for k, o in enumerate(q["o"]))
            block += [Paragraph(f"<b>{i}.</b> {q['q']}", BODY), Paragraph(opts, ParagraphStyle("opt", parent=BODY, leftIndent=14, spaceBefore=2, spaceAfter=8))]
            story.append(KeepTogether(block))
        story += [PageBreak(), Paragraph("Answer key and explanations", H2)]
        for i, q in enumerate(qs, 1):
            story.append(Paragraph(f"<b>{i}. ({'abcd'[q['a']]}) {q['o'][q['a']]}</b> · {q['e']}", ParagraphStyle("ans", parent=BODY, spaceAfter=5)))
        counts[name] = build(name, t["title"], story)

    (ROOT / "src" / "data" / "pdfPages.json").write_text(json.dumps(counts, indent=1) + "\n")
    total = sum(f.stat().st_size for f in OUT.rglob("*") if f.is_file())
    print(f"{len(counts)} PDFs, {sum(counts.values())} pages, {total / 1024 / 1024:.1f} MB")


if __name__ == "__main__":
    main()
