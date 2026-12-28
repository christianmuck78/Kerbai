// Rechnung oder Beleg: Aussteller und Empfänger statt nur "USt-IdNr. steht drauf"
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage(); let err = 0; p.on('pageerror', e => { err++; console.log('ERR', e.message); });
  await p.goto('http://localhost:8765/app/index.html?selftest#eingang'); await p.waitForTimeout(600);
  const res = await p.evaluate(() => { window.__kt.run("S.profile = Object.assign(S.profile, { firma:'Muster Design Studio', stnr:'214/5678/0000', ustid:'DE 123 456 789' }); S.kunden = [{ id:'k1', name:'Atelier Nord GmbH' }];");
    const C = t => window.__kt.classifyText(t);
    const fill = ' Position Menge Einzelpreis Gesamt Summe netto brutto Zahlbar innerhalb von 14 Tagen.';
    return {
      adobe: C('Adobe Systems Software Ireland Ltd 4-6 Riverwalk Dublin VAT No: IE6364992H Invoice Number IEE2026001 Bill To Muster Design Studio Customer VAT No: DE123456789 Creative Cloud All Apps Reverse Charge - VAT to be accounted for by the recipient' + fill),
      adobeDe: C('Adobe Systems Software Ireland Ltd USt-IdNr. IE6364992H Rechnung Rechnungsempfänger Muster Design Studio USt-IdNr. des Kunden: DE123456789 Steuerschuldnerschaft des Leistungsempfängers' + fill),
      eigen: C('Muster Design Studio Musterweg 1 Köln Rechnung RE-2026-050 an Atelier Nord GmbH Steuernummer 214/5678/0000' + fill),
      eigenNurUstid: C('Muster Design Studio USt-IdNr. DE123456789 Rechnung RE-2026-051 Atelier Nord GmbH' + fill),
      eigenEU: C('Muster Design Studio USt-IdNr. DE123456789 Rechnung RE-2026-052 Kunde: Studio Brut NL USt-IdNr. des Kunden NL123456789B01 Reverse Charge' + fill),
      telekom: C('Telekom Deutschland GmbH USt-IdNr. DE 814 645 262 Rechnung Kundennummer 123 Muster Design Studio' + fill),
      meinRcOhneKontext: C('Google Ireland Limited VAT IE6388047V Invoice Muster Design Studio DE123456789 reverse charge' + fill),
    }; });
  for (const [k,v] of Object.entries(res)) console.log(k.padEnd(18), v.kind.padEnd(9), v.why);
  const want = { adobe:'beleg', adobeDe:'beleg', eigen:'rechnung', eigenNurUstid:'rechnung', eigenEU:'rechnung', telekom:'beleg', meinRcOhneKontext:'beleg' };
  const bad = Object.keys(want).filter(k => res[k].kind !== want[k]); console.log(bad.length || err ? 'FEHLER ' + bad : 'ALLES OK'); await b.close(); })();
