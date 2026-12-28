// Monatliche Rechnungen mit gleichem Betrag und Händler sind keine Dubletten, wenn Leistungszeitraum oder Belegnummer abweichen
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await (await b.newContext({viewport:{width:1280,height:900}})).newPage(); let err = 0;
  p.on('pageerror', e => { err++; console.log('ERR', e.message); });
  await p.goto('http://localhost:8765/app/index.html?selftest#dubletten'); await p.waitForTimeout(700);
  const R = src => p.evaluate(s => window.__kt.run(s), src);
  const T = ['Rechnung Nr. 4711 Leistungszeitraum: 01.11.2026 - 30.11.2026 Betrag 59,50', 'Abrechnungszeitraum November 2026', 'Billing period Nov 1, 2026 – Nov 30, 2026', 'Leistungsmonat 10/2026', 'Zeitraum vom 01.12. bis 31.12.2026', 'Leistungsdatum: 15.10.2026', 'Rechnung ohne Angabe'];
  console.log('lokal:', await R(`${JSON.stringify(T)}.map(t => { const x = lzLocal(t); return x ? x.von + '…' + x.bis : '–'; }).join(' | ')`));
  await R(`S.belege = []; S.dismissed = {}; S.dubletten = [];
    const mk = (id, datum, extra) => Object.assign({ id, created:datum, quelle:'upload', haendler:'Soft GmbH', datum, kategorie:'Bürobedarf', pos:[{satz:19,brutto:59.5}], betrieblich:true, vorsteuer:true }, extra);
    S.belege.push(mk('a','2026-11-02',{lvon:'2026-10-01',lbis:'2026-10-31'}), mk('b','2026-11-03',{lvon:'2026-11-01',lbis:'2026-11-30'}),
      mk('c','2026-12-02',{belegnr:'R-100'}), mk('d','2026-12-03',{belegnr:'R-101'}),
      mk('e','2026-12-20',{}), mk('f','2026-12-21',{})); render(); 0`);
  console.log('a/b anderer Zeitraum:', await R("String(!!dupOf(S.belege.find(x=>x.id==='b')))"), '| c/d andere Nummer:', await R("String(!!dupOf(S.belege.find(x=>x.id==='d')))"), '| e/f ohne Angaben:', await R("String(!!dupOf(S.belege.find(x=>x.id==='f')))"));
  console.log('Hinweise PRÜFEN:', await R("tasks().filter(t=>t.k==='PRÜFEN').map(t=>t.id).join(',')"), '| mögliche:', await R("dupSimilar().map(x=>x.b.id+'~'+x.o.id).join(',')"));
  // Leistungszeitraum am Beleg nachtragen lässt den Hinweis verschwinden
  await R("S.belege.find(x=>x.id==='e').lvon='2026-11-01'; S.belege.find(x=>x.id==='f').lvon='2026-12-01'; 0");
  console.log('nach Nachtragen:', await R("dupSimilar().length + ' / ' + tasks().filter(t=>t.k==='PRÜFEN').length"));
  console.log(err ? 'FEHLER' : 'ALLES OK'); await b.close(); })();
