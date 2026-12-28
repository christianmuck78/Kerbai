// Erzeugt eine zweiseitige Muster-Rechnung (fiktive Daten) für Tests: node tools/mkinv_2seiten.js <pdf-lib.min.js> <ziel.pdf>
const PDFLib = require(process.argv[2]); const fs = require('fs');
(async () => { const { PDFDocument, StandardFonts } = PDFLib; const doc = await PDFDocument.create(); const f = await doc.embedFont(StandardFonts.Helvetica);
  const page = () => { const p = doc.addPage([595, 842]); const t = (s, x, y, z = 10) => p.drawText(s, { x, y, size: z, font: f }); return { p, t }; };
  const kopf = (t, n) => { t('Muster Design Studio', 400, 800, 12); t('Musterweg 1 · 50667 Köln', 400, 786, 8); t(`Seite ${n} von 2`, 270, 30, 8); t('Muster Design Studio · Steuernummer 214/5678/0000 · USt-IdNr. DE123456789', 120, 45, 7); };
  const tab = (t, y) => { t('Pos.', 50, y); t('Beschreibung', 80, y); t('Menge', 330, y); t('Einzelpreis', 400, y); t('Betrag', 500, y); };
  let { t } = page(); kopf(t, 1);
  t('Muster Design Studio · Musterweg 1 · 50667 Köln', 56, 700, 7); t('Studio Seeblick GmbH', 56, 680); t('Frau Lind', 56, 666); t('Uferweg 12', 56, 652); t('23552 Lübeck', 56, 638);
  t('Rechnung', 56, 590, 16); t('Rechnungsnummer: RE-2026-070', 380, 600); t('Rechnungsdatum: 10.12.2026', 380, 586); t('Leistungszeitraum: 01.11.2026 - 30.11.2026', 380, 572);
  tab(t, 530); const pos = [['1','Konzept und Moodboard','8 Std','95,00','760,00'],['2','Logo-Entwurf, drei Varianten','12 Std','95,00','1.140,00']];
  pos.forEach((q, i) => { const y = 510 - i * 18; t(q[0], 50, y); t(q[1], 80, y); t(q[2], 330, y); t(q[3], 400, y); t(q[4], 500, y); });
  t('Übertrag', 400, 440); t('1.900,00', 500, 440);
  ({ t } = page()); kopf(t, 2); tab(t, 760); t('3', 50, 740); t('Reinzeichnung und Druckdaten', 80, 740); t('4 Std', 330, 740); t('95,00', 400, 740); t('380,00', 500, 740);
  t('Summe netto', 400, 700); t('2.280,00', 500, 700); t('Umsatzsteuer 19 %', 400, 684); t('433,20', 500, 684); t('Gesamtbetrag', 400, 664); t('2.713,20', 500, 664);
  t('Zahlbar innerhalb von 14 Tagen ohne Abzug.', 56, 620);
  fs.writeFileSync(process.argv[3], await doc.save()); })();
