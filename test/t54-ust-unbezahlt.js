// Ist-Versteuerung: Rechnungen ohne Zahlungsdatum werden auf der Umsatzsteuer-Seite gezeigt und lassen sich gesammelt als bezahlt eintragen
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await (await b.newContext({viewport:{width:1280,height:900}})).newPage(); let err = 0;
  p.on('pageerror', e => { err++; console.log('ERR', e.message); });
  await p.goto('http://localhost:8765/app/index.html?selftest#ust'); await p.waitForTimeout(700);
  const R = src => p.evaluate(s => window.__kt.run(s), src);
  await R(`S.profile = Object.assign(S.profile, { status:'regel', zeitraum:'quartal', versteuerung:'ist' }); S.belege = []; S.standard = []; S.ustva = {};
    S.rechnungen = [
      {id:'r1',nummer:'2026010',kunde:'Atelier Nord',datum:'2026-10-05',netto19:1000,netto7:0,netto0:0,bezahltAm:''},
      {id:'r2',nummer:'2026011',kunde:'Verlag Ostwind',datum:'2026-11-10',netto19:500,netto7:0,netto0:0,bezahltAm:''},
      {id:'r3',nummer:'2026012',kunde:'Kanzlei Weber',datum:'2026-12-01',netto19:200,netto7:0,netto0:0,bezahltAm:''}];
    UI.ustRef = '2026-10-01'; render(); 0`);
  console.log('Kz 81 vorher:', await R("ust(period('quartal','2026-10-01')).kz81"));
  console.log('Karte:', (await p.locator('#unpaid h2').innerText()));
  await p.screenshot({ path: process.argv[2] + '/unpaid.png' });
  await p.locator('.up_d[data-id="r1"]').fill('2026-10-20');
  await p.locator('.up_ck[value="r2"]').check(); await p.locator('#up_bulk').fill('2026-11-30');
  await p.click('[data-act=upsave]'); await p.waitForTimeout(200);
  console.log('Kz 81 nachher:', await R("ust(period('quartal','2026-10-01')).kz81"), '| bezahlt:', await R("S.rechnungen.map(r=>r.nummer+':'+(r.bezahltAm||'–')).join(', ')"));
  await p.click('#up_all'); console.log('Alle ausgewählt:', await p.locator('.up_ck:checked').count());
  console.log(err ? 'FEHLER' : 'ALLES OK'); await b.close(); })();
