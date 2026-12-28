// Umstellung SKR03 → SKR04, Kontenliste, Jahresübersicht (xlsx) und DATEV-Buchungsstapel mit fiktiven Daten
const { chromium } = require('playwright'); const fs = require('fs');
const OUT = process.argv[2] || '/tmp';
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({viewport:{width:1280,height:900}, acceptDownloads:true}); const p = await ctx.newPage(); let err = 0;
  p.on('pageerror', e => { err++; console.log('ERR', e.message); }); p.on('dialog', d => d.accept());
  await p.goto('http://localhost:8765/app/index.html?selftest#stammdaten'); await p.waitForTimeout(700);
  const R = src => p.evaluate(s => window.__kt.run(s), src);
  await R(`S.profile = Object.assign(S.profile||{}, {firma:'Test Studio', skr:'SKR03', status:'regel', versteuerung:'ist'});
    S.belege = [
      {id:'b1',created:'2026-01-01',haendler:'Café Muster',datum:'2026-02-03',kategorie:'Bewirtung',pos:[{satz:19,brutto:119}],betrieblich:true,vorsteuer:true,belegnr:'R-17/2026'},
      {id:'b2',created:'2026-01-01',haendler:'Netz AG',datum:'2026-04-10',kategorie:'Telefon und Internet',pos:[{satz:19,brutto:59.5}],betrieblich:true,vorsteuer:true},
      {id:'b3',created:'2026-01-01',haendler:'Buchladen "Seite"',datum:'2026-07-01',kategorie:'Arbeitsmittel / Bürobedarf',pos:[{satz:7,brutto:21.4},{satz:19,brutto:11.9}],betrieblich:true,vorsteuer:true},
      {id:'b4',created:'2026-01-01',haendler:'Privatkauf',datum:'2026-08-01',kategorie:'Sonstiges',pos:[{satz:19,brutto:50}],betrieblich:false},
      {id:'b5',created:'2026-01-01',haendler:'Offen GmbH',datum:'2026-09-01',kategorie:'Sonstiges',pos:[{satz:19,brutto:10}],betrieblich:null},
      {id:'b6',created:'2026-01-01',haendler:'Software Ltd',datum:'2026-11-05',kategorie:'Software und Abos',pos:[{satz:19,brutto:23.8}],betrieblich:true,vorsteuer:true},
      {id:'b7',created:'2026-01-01',haendler:'Vorjahr',datum:'2025-12-30',kategorie:'Porto',pos:[{satz:0,brutto:5}],betrieblich:true}];
    S.rechnungen = [
      {id:'r1',nummer:'2026001',kunde:'Atelier Nord',datum:'2026-03-01',bezahltAm:'2026-03-15',netto19:1000,netto7:0,netto0:0},
      {id:'r2',nummer:'2026002',kunde:'Verlag Ostwind',datum:'2026-12-01',bezahltAm:'',netto19:500,netto7:0,netto0:0},
      {id:'r3',nummer:'2026003',kunde:'Buch & Co',datum:'2026-05-01',bezahltAm:'2026-05-20',netto19:0,netto7:200,netto0:0}];
    delete S.konten; S.datev = {}; render(); 0`);
  await p.goto('http://localhost:8765/app/index.html?selftest#stammdaten'); await p.waitForTimeout(500);
  console.log('Kontenliste SKR03:', await p.locator('#kcard .kt_a').first().inputValue());
  await p.click('[data-act=mig04]'); await p.waitForTimeout(200);
  console.log('Plan:', await R("migPlan().map(x=>x.alt+'→'+x.neu+(x.unklar?'?':'')+' ('+x.n+')').join(', ')"));
  await p.selectOption('select.mig_s[data-alt="Telefon und Internet"]', 'Internet');
  await p.screenshot({path: OUT + '/mig.png'});
  await p.click('[data-act=mig04go]'); await p.waitForTimeout(300);
  console.log('Nach Umstellung:', await R("P().skr + ' | ' + S.belege.map(b=>b.kategorie+':'+katKonto(b.kategorie)).join(', ')"));
  // Umbenennen in der Kontenliste
  const idx = await R("KATS().findIndex(x=>x[0]==='Software und EDV')"); await p.locator('#kcard .kt_n').nth(idx).fill('EDV und Software'); await p.locator('#kcard .kt_a').nth(idx).fill('6815');
  await p.click('[data-act=ktsave]'); await p.waitForTimeout(200);
  console.log('Umbenannt:', await R("S.belege.find(b=>b.id==='b6').kategorie + ':' + katKonto('EDV und Software')"));
  await p.screenshot({path: OUT + '/stamm.png', fullPage:true});
  // Export ohne DATEV-Angaben
  await R("location.hash='#export'; 0"); await p.waitForTimeout(400);
  console.log('DATEV gesperrt ohne Angaben:', await p.locator('[data-act=jdatev]').isDisabled(), '| Excel frei:', !(await p.locator('[data-act=jxlsx]').isDisabled()));
  await R("S.datev = {berater:'12345', mandant:'678', geld:'1800'}; render(); 0"); await p.waitForTimeout(200);
  console.log('DATEV frei:', !(await p.locator('[data-act=jdatev]').isDisabled()));
  await p.screenshot({path: OUT + '/export.png'});
  await R(`(async()=>{ const c=document.createElement('canvas'); c.width=200; c.height=300; const g=c.getContext('2d'); g.fillStyle='#fff'; g.fillRect(0,0,200,300); g.fillStyle='#000'; g.fillText('Testbeleg',20,40);
    await putImg('b1', c.toDataURL('image/jpeg',0.8)); await putImg('orig_b3', 'data:application/pdf;base64,' + btoa('%PDF-1.4 test')); await putImg('pdf_r1', 'data:application/pdf;base64,' + btoa('%PDF-1.4 re')); return 1; })()`);
  for (const a of ['jxlsx','jdatev','jzip']) { const [d] = await Promise.all([p.waitForEvent('download'), p.click(`[data-act=${a}]`)]); const f = OUT + '/' + d.suggestedFilename(); await d.saveAs(f); console.log('Datei:', f); }
  console.log(err ? 'FEHLER' : 'ALLES OK'); await b.close(); })();
