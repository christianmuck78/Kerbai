// To-dos: fehlende Belege zu Standardkosten, Nachreichen ersetzt den Platzhalter, Hinweis auf Berichtigung
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await (await b.newContext({viewport:{width:1280,height:900}})).newPage(); let err = 0;
  p.on('pageerror', e => { err++; console.log('ERR', e.message); });
  await p.goto('http://localhost:8765/app/index.html?selftest#todos'); await p.waitForTimeout(700);
  const R = src => p.evaluate(s => window.__kt.run(s), src);
  await R(`S.profile = Object.assign(S.profile, { firma:'Test', status:'regel', zeitraum:'quartal', versteuerung:'ist' }); S.belege = []; S.ustva = {}; S.dismissed = {};
    S.standard = [
      { id:'h', skip:{}, name:'Handy', haendler:'Mobilfunk AG', kategorie:'Telefon', pos:[{satz:19,brutto:119}], rhythmus:'monat', tag:5, start:'2026-09-01', ende:'', dauerrechnung:false, aktiv:true },
      { id:'m', skip:{}, name:'Miete', haendler:'Vermieter', kategorie:'Miete und Raumkosten', pos:[{satz:0,brutto:500}], rhythmus:'monat', tag:1, start:'2026-09-01', ende:'', dauerrechnung:true, aktiv:true, erinnern:false },
      { id:'l', skip:{}, name:'Lizenz', haendler:'Soft GmbH', kategorie:'Software und EDV', pos:[{satz:19,brutto:59.5}], rhythmus:'monat', tag:10, start:'2026-11-01', ende:'', dauerrechnung:false, aktiv:true } ];
    sbNoReceipt('h','2026-09'); S.ustva['2026-Q3'] = '2026-10-10'; render(); 0`);
  const list = async () => (await R("todoList().map(x=>x.kind+':'+(x.t?x.t.name+' '+x.o.key:x.b.haendler)).join(', ')"));
  console.log('To-dos:', await list());
  console.log('Badge:', await p.locator('#sideLinks a[href="#todos"] .badge').innerText());
  await p.screenshot({ path: process.argv[2] + '/todos.png' });
  // 1) Nachreichen per Knopf (Upload simuliert): Handy September, anderer Betrag, Q3 schon abgegeben
  await R(`UI.pendingStd = { tid:'h', key:'2026-09' }; const b = { id:'n1', created:today(), quelle:'upload', haendler:'Mobilfunk AG', datum:'2026-09-06', kategorie:'', pos:[{satz:19,brutto:130.9}], betrieblich:null, vorsteuer:true }; S.belege.push(b); sbLinkNew(b); render(); 0`);
  console.log('Nach Upload Sept.:', await R("S.belege.filter(b=>b.std==='h'&&b.stdKey==='2026-09').map(b=>b.quelle+' '+bGross(b)).join(', ')"), '| Berichtigung:', await R("JSON.stringify(S.belege.find(b=>b.id==='n1').berichtigung)"));
  // 2) Beleg kommt über Dropbox/E-Mail: automatische Zuordnung über Händler und Datum
  await R(`const b = { id:'n2', created:today(), quelle:'dropbox', haendler:'Soft GmbH', datum:'2026-11-11', kategorie:'', pos:[{satz:19,brutto:59.5}], betrieblich:null, vorsteuer:true }; S.belege.push(b); sbLinkNew(b); render(); 0`);
  console.log('Lizenz Nov. zugeordnet:', await R("S.belege.find(b=>b.id==='n2').stdKey"));
  console.log('To-dos danach:', await list());
  await p.screenshot({ path: process.argv[2] + '/todos2.png' });
  // 3) Kein Beleg nötig
  await p.locator('[data-todook^="ber"]').click(); await p.waitForTimeout(150);
  const n0 = (await R('todoList().length')); await p.locator('[data-todook^="todo"]').first().click(); await p.waitForTimeout(150);
  console.log('Erledigt-Knöpfe:', n0, '→', await R('todoList().length'));
  console.log('Belege-Badge ohne STANDARD:', await R("tasks().filter(t=>t.area==='belege'&&t.k==='STANDARD').length"));
  console.log(err ? 'FEHLER' : 'ALLES OK'); await b.close(); })();
