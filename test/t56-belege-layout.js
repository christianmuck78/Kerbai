// Belege: Standardbelege zugeklappt mit Kurzzeile, Dubletten-Hinweis ganz unten
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await (await b.newContext({viewport:{width:1280,height:900}})).newPage(); let err = 0;
  p.on('pageerror', e => { err++; console.log('ERR', e.message); });
  await p.goto('http://localhost:8765/app/index.html?selftest#belege'); await p.waitForTimeout(700);
  const R = src => p.evaluate(s => window.__kt.run(s), src);
  await R(`delete ST().sbOpen; S.dismissed = {}; S.standard = [{ id:'h', skip:{}, name:'Handy', haendler:'Mobilfunk AG', kategorie:'Telefon', pos:[{satz:19,brutto:119}], rhythmus:'monat', tag:5, start:'2026-11-01', ende:'', aktiv:true }];
    S.belege = [{id:'x1',created:'2026-12-01',haendler:'Papier AG',datum:'2026-12-01',kategorie:'Bürobedarf',pos:[{satz:19,brutto:20}],betrieblich:true,vorsteuer:true}];
    S.dubletten = [{id:'d1',kind:'beleg',item:{id:'d1',haendler:'Papier AG',datum:'2026-12-01',pos:[{satz:19,brutto:20}]},of:{typ:'beleg',id:'x1',label:'Papier AG'},why:'gleiche Datei',at:'2026-12-02'}]; render(); 0`);
  const order = await p.evaluate(() => [...document.querySelectorAll('#view > .card')].map(c => (c.querySelector('h2,button[data-act=sbtoggle],label') || c).textContent.trim().slice(0,30)));
  console.log('Reihenfolge:', order.join(' | '));
  console.log('Standardbelege zu:', await p.locator('[data-act=sbtoggle]').innerText(), '| Liste sichtbar:', await p.locator('[data-sb="h"]').count());
  await p.screenshot({ path: process.argv[2] + '/belege.png' });
  await p.click('[data-act=sbtoggle]'); await p.waitForTimeout(150);
  console.log('aufgeklappt:', await p.locator('[data-sb="h"]').count(), '| gemerkt:', await R('String(ST().sbOpen)'));
  console.log(err ? 'FEHLER' : 'ALLES OK'); await b.close(); })();
