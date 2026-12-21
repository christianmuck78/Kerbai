import sys, json
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.pagesizes import A4
F='/usr/share/fonts/truetype/liberation/'
pdfmetrics.registerFont(TTFont('Sans',F+'LiberationSans-Regular.ttf')); pdfmetrics.registerFont(TTFont('SansB',F+'LiberationSans-Bold.ttf'))
d=json.loads(open(sys.argv[2]).read()); c=canvas.Canvas(sys.argv[1],pagesize=A4); W,H=A4
de=lambda v: f'{v:,.2f}'.replace(',','X').replace('.',',').replace('X','.')
dd=lambda s: s[8:10]+'.'+s[5:7]+'.'+s[0:4]
c.setFillColorRGB(0.11,0.30,0.18); c.rect(0,H-14,W,14,fill=1,stroke=0)
c.setFont('SansB',20); c.drawString(56,H-80,'Muster Design Studio'); c.setFillColorRGB(0.4,0.4,0.4)
c.setFont('Sans',7.5); c.drawString(56,H-150,'Muster Design Studio · Musterweg 1 · 50667 Köln'); c.setFillColorRGB(0.1,0.1,0.1)
k=d['kunde']; c.setFont('Sans',10)
for i,l in enumerate([k['name'],k['zusatz'],k['strasse'],k['plz']+' '+k['ort']]): c.drawString(56,H-170-i*13,l)
c.setFont('Sans',9)
for i,(a,b) in enumerate([('Rechnungsnummer',d['rechnungsnummer']),('Rechnungsdatum',dd(d['datum'])),('Leistungszeitraum',d['leistung_von'][8:10]+'.'+d['leistung_von'][5:7]+'.–'+dd(d['leistung_bis'])),('Kundennummer',k['kundennummer'])]):
    c.drawString(360,H-170-i*13,a); c.drawRightString(W-56,H-170-i*13,b)
c.setFillColorRGB(0.11,0.30,0.18); c.setFont('SansB',16); c.drawString(56,H-270,'Rechnung'); c.setFillColorRGB(0.1,0.1,0.1)
c.setFont('Sans',9); y=H-300
c.drawString(56,y,'Leistung'); c.drawRightString(380,y,'Menge'); c.drawRightString(460,y,'Einzelpreis'); c.drawRightString(W-56,y,'Betrag'); y-=6; c.line(56,y,W-56,y); y-=14
U={'HUR':'Std.','LS':'pauschal','DAY':'Tage'}
net=0; grp=''
for p in d['positionen']:
    if p.get('gruppe') and p['gruppe']!=grp:
        c.setFont('SansB',9); c.drawString(56,y,p['gruppe']); c.setFont('Sans',9); y-=16; grp=p['gruppe']
    c.drawString(56,y,p['text']+(f" (abzgl. {p['rabatt_prozent']} % Rabatt)" if p.get('rabatt_prozent') else '')); m=p['menge']; c.drawRightString(380,y,f"{m} {U[p['einheit']]}"); c.drawRightString(460,y,de(p['einzelpreis_netto'])+' €'); c.drawRightString(W-56,y,de(p['betrag_netto'])+' €'); y-=16; net+=p['betrag_netto']
rp=d['summen'].get('rabatt_prozent',0)
if rp:
    al=round(net*rp/100,2); c.drawString(56,y-4,f"{d['summen'].get('rabatt_text') or 'Rabatt'} {rp} % auf {de(net)} €"); c.drawRightString(W-56,y-4,'−'+de(al)+' €'); net=round(net-al,2)
y=H-470; c.line(300,y+10,W-56,y+10)
for a,b,bold in [('Summe netto',de(net)+' €',0),('Umsatzsteuer 19 %',de(round(net*0.19,2))+' €',0),('Rechnungsbetrag',de(round(net*1.19,2))+' €',1)]:
    c.setFont('SansB' if bold else 'Sans',10 if bold else 9); c.drawString(300,y,a); c.drawRightString(W-56,y,b); y-=15
c.setFont('Sans',9); c.drawString(56,y-20,f"Zahlbar bis {dd(d['faellig'])} ohne Abzug. Vielen Dank für den Auftrag!")
c.setFont('Sans',7); c.setFillColorRGB(0.4,0.4,0.4)
c.drawString(56,50,'Muster Design Studio · Inh. Alex Muster · Musterweg 1 · 50667 Köln · St.-Nr. 214/5678/0000')
c.drawString(56,40,'Sparkasse KölnBonn · IBAN DE89 3704 0044 0532 0130 00 · BIC COBADEFFXXX')
c.save()
