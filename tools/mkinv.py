import sys
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.pagesizes import A4
F='/usr/share/fonts/truetype/liberation/'
pdfmetrics.registerFont(TTFont('Sans',F+'LiberationSans-Regular.ttf'))
pdfmetrics.registerFont(TTFont('SansB',F+'LiberationSans-Bold.ttf'))
out, no, wrong = sys.argv[1], sys.argv[2], sys.argv[3]=='1'
c=canvas.Canvas(out,pagesize=A4); W,H=A4
c.setFillColorRGB(0.1,0.3,0.2); c.rect(0,H-14,W,14,fill=1,stroke=0); c.setFillColorRGB(0,0,0)
c.setFont('SansB',20); c.drawString(56,H-80,'Muster Design Studio')
c.setFont('Sans',7.5); c.drawString(56,H-150,'Muster Design Studio · Musterweg 1 · 50667 Köln')
c.setFont('Sans',10)
for i,l in enumerate(['Bäckerei Krume GmbH','z. Hd. Frau Lenz','Hauptstraße 12' if not wrong else 'Hauptstr. 21','50823 Köln']): c.drawString(56,H-170-i*13,l)
c.setFont('Sans',9)
for i,(a,b) in enumerate([('Rechnungsnummer',no),('Rechnungsdatum','15.12.2026'),('Leistungszeitraum','01.11.–30.11.2026'),('Kundennummer','K-1007')]):
    c.drawString(360,H-170-i*13,a); c.drawRightString(W-56,H-170-i*13,b)
c.setFont('SansB',16); c.drawString(56,H-270,'Rechnung')
c.setFont('Sans',9); y=H-300
c.drawString(56,y,'Leistung'); c.drawRightString(380,y,'Menge'); c.drawRightString(460,y,'Einzelpreis'); c.drawRightString(W-56,y,'Betrag'); y-=6; c.line(56,y,W-56,y); y-=14
for t,m,pr in [('Gestaltung Verpackung Weihnachtsedition',24,'85,00'),('Reinzeichnung und Druckdaten',6,'85,00'),('Nutzungsrecht Print, 1 Jahr',1,'450,00')]:
    c.drawString(56,y,t); c.drawRightString(380,y,f'{m} {"Std." if m>1 else "pauschal"}'); c.drawRightString(460,y,pr+' €')
    v=m*float(pr.replace(',','.')); c.drawRightString(W-56,y,f'{v:,.2f} €'.replace(',','X').replace('.',',').replace('X','.')); y-=16
y-=4; c.line(300,y,W-56,y); y-=14
for a,b,bold in [('Summe netto','3.000,00 €',0),('Umsatzsteuer 19 %','570,00 €',0),('Rechnungsbetrag','3.570,00 €',1)]:
    c.setFont('SansB' if bold else 'Sans',10 if bold else 9); c.drawString(300,y,a); c.drawRightString(W-56,y,b); y-=15
c.setFont('Sans',9); c.drawString(56,y-20,'Zahlbar bis 29.12.2026 ohne Abzug. Vielen Dank für den Auftrag!')
c.setFont('Sans',7)
c.drawString(56,50,'Muster Design Studio · Inh. Alex Muster · Musterweg 1 · 50667 Köln · St.-Nr. 214/5678/0000')
c.drawString(56,40,'Sparkasse KölnBonn · IBAN DE89 3704 0044 0532 0130 00 · BIC COBADEFFXXX')
c.save()
