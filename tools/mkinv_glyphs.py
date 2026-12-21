"""Wie mkinv2.py, setzt aber jeden Buchstaben einzeln mit leichter Laufweite und Grundlinien-Versatz (so wie InDesign-PDFs oft aussehen)."""
import sys, runpy, random
from reportlab.pdfgen import canvas
from reportlab.pdfbase.pdfmetrics import stringWidth
random.seed(7)
orig_ds, orig_rs = canvas.Canvas.drawString, canvas.Canvas.drawRightString
def ds(self, x, y, text, *a, **k):
    f, sz = self._fontname, self._fontsize; cx = x; yo = random.choice([0, 0.3, -0.3])
    for ch in text:
        orig_ds(self, cx, y + yo, ch); cx += stringWidth(ch, f, sz) + 0.25
def rs(self, x, y, text, *a, **k):
    w = sum(stringWidth(ch, self._fontname, self._fontsize) + 0.25 for ch in text); ds(self, x - w, y, text)
canvas.Canvas.drawString, canvas.Canvas.drawRightString = ds, rs
runpy.run_path('tools/mkinv2.py', run_name='__main__')
