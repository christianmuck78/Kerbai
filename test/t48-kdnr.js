// Kundennummern: automatisch ab 1001, nächste freie, keine Wiederverwendung, Warnung bei doppelter Nummer
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await (await b.newContext({viewport:{width:1280,height:900}})).newPage(); let err = 0;
  p.on('pageerror', e => { err++; console.log('ERR', e.message); });
  await p.goto('http://localhost:8765/app/index.html?selftest#kunden'); await p.waitForTimeout(700);
  const R = src => p.evaluate(s => window.__kt.run(s), src);
  const neu = async (name, nr) => { await R("openKunde('')"); await p.waitForTimeout(150); const vor = await p.inputValue('#k_kdnr'); await p.fill('#k_name', name); if (nr !== undefined) await p.fill('#k_kdnr', nr); await p.click('[data-act=saveku]'); await p.waitForTimeout(250); return vor; };
  console.log('Vorschlag 1:', await neu('Atelier Nord'));
  console.log('Vorschlag 2:', await neu('Verlag Ostwind'));
  await R("K().push({id:'x',name:'Altkunde',kdnr:'1007'}); 0"); console.log('nach Altkunde 1007, Vorschlag:', await neu('Kanzlei Weber'));
  await R("S.kunden = K().filter(k=>k.name!=='Kanzlei Weber'); 0"); console.log('nach Löschen von 1008, Vorschlag:', await R('kdNext()'));
  await neu('Doppelt GmbH', '1001'); console.log('doppelt abgelehnt:', !(await R("!!K().find(k=>k.name==='Doppelt GmbH')")), '|', await p.locator('.toast').last().innerText());
  console.log('Nummern:', await R("K().map(k=>k.name+':'+k.kdnr).join(', ')"));
  console.log(err ? 'FEHLER' : 'ALLES OK'); await b.close(); })();
