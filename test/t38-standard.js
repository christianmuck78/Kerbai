// Wiederkehrende Kosten: Standardwert ohne Beleg zählt vorläufig in Kz. 66, Prüfreport, Erinnerung abschaltbar
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await (await b.newContext({viewport:{width:420,height:1000}})).newPage(); let err = 0;
  p.on('pageerror', e => { err++; console.log('ERR', e.message); });
  await p.goto('http://localhost:8765/app/index.html?selftest#belege'); await p.waitForTimeout(700);
  const r = await p.evaluate(src => window.__kt.run(src), "(() => {\n    S.profile = Object.assign(S.profile, { firma:'Test', status:'regel', zeitraum:'quartal', versteuerung:'ist' });\n    S.standard = [\n      { id:'h', skip:{}, name:'Handy', haendler:'Mobilfunk AG', kategorie:'Telefon und Internet', pos:[{satz:19,brutto:119}], rhythmus:'monat', tag:5, start:'2026-07-01', ende:'', dauerrechnung:false, aktiv:true },\n      { id:'m', skip:{}, name:'Miete', haendler:'Vermieter', kategorie:'Miete und Raumkosten', pos:[{satz:0,brutto:500}], rhythmus:'monat', tag:1, start:'2026-07-01', ende:'', dauerrechnung:true, aktiv:true, erinnern:false },\n      { id:'l', skip:{}, name:'Lizenz', haendler:'Soft GmbH', kategorie:'Software und Abos', pos:[{satz:19,brutto:59.5}], rhythmus:'monat', tag:10, start:'2026-07-01', ende:'', dauerrechnung:false, aktiv:true, prov:'netto' } ];\n    S.belege.push({ id:'b1', created:'2026-07-06', quelle:'upload', haendler:'Mobilfunk AG', datum:'2026-07-06', kategorie:'Telefon und Internet', pos:[{satz:19,brutto:130.9}], betrieblich:true, vorsteuer:true });\n    sbMatch(S.belege.at(-1));\n    const per = period('quartal', '2026-07-01'); const u = ust(per);\n    const tasks = []; sbTasks(tasks);\n    return { kz66: u.kz66, prov: u.prov.length, provVst: u.provVst, link: S.belege.at(-1).stdKey, taskNames: [...new Set(tasks.filter(t=>t.k==='STANDARD').map(t=>t.t.split(' · ')[0]))] };\n  })()");
  console.log(JSON.stringify(r));
  // erwartet: Juli Beleg 130,90 (Steuer 20,90) + Aug/Sep Handy vorläufig 2×19,00 = 58,90; Miete 0 %, Lizenz ohne Vorsteuer
  console.log('Kz66 richtig:', r.kz66 === 58.9, 'Erinnerung nur Handy+Lizenz:', JSON.stringify(r.taskNames));
  await p.evaluate(src => window.__kt.run(src), "(() => { UI.ustRef = '2026-07-01'; save(); })()"); await p.goto('http://localhost:8765/app/index.html?selftest#ust'); await p.waitForTimeout(800);
  await p.evaluate(src => window.__kt.run(src), "(() => { UI.ustRef = '2026-07-01'; render(); })()"); await p.waitForTimeout(300);
  const card = await p.locator('.card', { hasText:'Prüfreport Standardbelege' }).innerText(); console.log(card.replace(/\n+/g,' | ').slice(0,900));
  await p.locator('.card', { hasText:'Prüfreport Standardbelege' }).screenshot({ path: process.env.SHOT || '/tmp/t38.png' });
  await p.locator('[data-sbskip^="h|2026-08"]').click(); await p.waitForTimeout(300);
  console.log('nach Überspringen Kz66:', await p.evaluate(src => window.__kt.run(src), "(() => ust(period('quartal','2026-07-01')).kz66)()"));
  await p.evaluate(src => window.__kt.run(src), "(() => openStd('h'))()"); await p.waitForTimeout(200); console.log('Formular hat Auswahl:', await p.locator('#s_prov').count(), await p.locator('#s_eri').count());
  console.log(err ? 'FEHLER' : 'ALLES OK'); await b.close(); })();
