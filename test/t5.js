const { chromium } = require('playwright'); const fs = require('fs');
const J = (no, strasse) => ({rechnungsnummer:no,datum:'2026-12-15',leistung_von:'2026-11-01',leistung_bis:'2026-11-30',faellig:'2026-12-29',zahlungsziel_tage:0,
  absender:{name:'Muster Design Studio',strasse:'Musterweg 1',plz:'50667',ort:'Köln',steuernummer:'214/5678/0000',ustid:''},
  kunde:{name:'Bäckerei Krume GmbH',zusatz:'z. Hd. Frau Lenz',strasse,plz:'50823',ort:'Köln',land:'DE',ustid:'',kundennummer:'K-1007',leitweg_id:''},
  positionen:[{text:'Gestaltung Verpackung Weihnachtsedition',menge:24,einheit:'HUR',einzelpreis_netto:85,betrag_netto:2040,satz:19},{text:'Reinzeichnung und Druckdaten',menge:6,einheit:'HUR',einzelpreis_netto:85,betrag_netto:510,satz:19},{text:'Nutzungsrecht Print, 1 Jahr',menge:1,einheit:'LS',einzelpreis_netto:450,betrag_netto:450,satz:19}],
  summen:{netto:3000,ust_19:570,ust_7:0,brutto:3570},steuerhinweis:'',kleinunternehmer_hinweis:false,waehrung:'EUR',unsicher:''});
(async () => { const b = await chromium.launch(); const p = await b.newPage({viewport:{width:1280,height:900}});
  const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{ if(m.type()==='error') errs.push('console: '+m.text()); });
  await p.exposeFunction('__save', (name, b64) => fs.writeFileSync('out_'+name, Buffer.from(b64,'base64')));
  await p.addInitScript(() => { window.__prompts=[];
    window.claude = { use: async n => n==='downloads' ? { save: async ({filename,data}) => { const u = new Uint8Array(await data.arrayBuffer()); let s=''; for (const c of u) s+=String.fromCharCode(c); await window.__save(filename, btoa(s)); } }
      : n==='sample' ? { json: async (prompt) => { window.__prompts.push(prompt); const no = (prompt.match(/RE-2026-0\d\d/)||[''])[0]; return JSON.parse(JSON.stringify(window.__J[no])); } } : null }; });
  await p.route('https://cdnjs.cloudflare.com/**', route => { const u = route.request().url(); const f = u.includes('pdf-lib') ? '../val/pdf-lib-1.17.1/package/dist/pdf-lib.min.js' : u.includes('worker') ? '../val/pdfjs-dist-3.11.174/package/build/pdf.worker.min.js' : '../val/pdfjs-dist-3.11.174/package/build/pdf.min.js'; route.fulfill({path:f, contentType:'application/javascript', headers:{'access-control-allow-origin':'*'}}); });
  await p.goto('http://localhost:8765/index.html'); await p.waitForTimeout(600);
  await p.evaluate(j => { window.__J = j; }, {'RE-2026-046': J('RE-2026-046','Hauptstraße 12'), 'RE-2026-047': J('RE-2026-047','Hauptstr. 21'), 'RE-2026-048': J('RE-2026-048','Hauptstraße 12')});
  await p.click('[data-act=ttest]'); await p.waitForTimeout(300);
  await p.evaluate(()=>location.hash='stammdaten'); await p.waitForTimeout(200);
  await p.fill('#p_email','rechnung@muster-design.de'); await p.fill('#p_telefon','+49 221 123456'); await p.click('#pform button[type=submit]'); await p.waitForTimeout(200);
  await p.evaluate(()=>location.hash='kunden'); await p.waitForTimeout(200);
  await p.click('[data-act=newku]'); await p.fill('#k_name','Bäckerei Krume GmbH'); await p.fill('#k_kdnr','K-1007'); await p.fill('#k_strasse','Hauptstraße 12'); await p.fill('#k_plz','50823'); await p.fill('#k_ort','Köln'); await p.fill('#k_email','buchhaltung@krume.de');
  await p.click('[data-act=saveku]'); await p.waitForTimeout(200);
  await p.screenshot({path:'s_kunden.png'});
  await p.evaluate(()=>location.hash='rechnungen'); await p.waitForTimeout(200);
  await p.setInputFiles('#fRe','inv_ok.pdf'); await p.waitForTimeout(2500);
  console.log('prompt has IBAN?', (await p.evaluate(()=>window.__prompts[0])).includes('DE89'), 'redacted?', (await p.evaluate(()=>window.__prompts[0])).includes('[IBAN entfernt]'));
  console.log('status:', await p.textContent('#dlgBody .sig b'));
  await p.screenshot({path:'s_pruef_ok.png', fullPage:true});
  await p.click('[data-act=esave]'); await p.waitForTimeout(500);
  await p.click('[data-act=ezugferd]'); await p.waitForTimeout(2500);
  await p.click('[data-act=exml]'); await p.waitForTimeout(1500);
  console.log('after export:', await p.textContent('#dlgBody .sig b'));
  await p.click('[data-close]'); await p.waitForTimeout(200);
  // falsche Kundenadresse
  await p.setInputFiles('#fRe','inv_wrong.pdf'); await p.waitForTimeout(2500);
  console.log('wrong status:', await p.textContent('#dlgBody .sig b'));
  console.log('errors listed:', (await p.$$eval('#dlgBody .chip.c-r', e=>e.map(x=>x.closest('.item, tr')?.textContent.trim().slice(0,140)))));
  await p.screenshot({path:'s_pruef_wrong.png', fullPage:true});
  await p.click('[data-close]');
  // Behörde
  await p.setInputFiles('#fRe','inv_ok.pdf'); await p.waitForTimeout(300);
  await p.evaluate(()=>{}); await p.waitForTimeout(2500);
  // Rechnungsnummer ist doppelt -> ändern auf 048
  await p.fill('#e_no','RE-2026-048'); await p.click('[data-act=erecheck]'); await p.waitForTimeout(200);
  await p.check('#e_beh'); await p.waitForTimeout(300);
  await p.fill('#e_lw','991-12345-85'); await p.click('[data-act=erecheck]'); await p.waitForTimeout(200);
  console.log('lw bad errors:', await p.$$eval('#dlgBody .chip.c-r', e=>e.map(x=>x.closest('.item')?.textContent.trim().slice(0,100))));
  const lw = '04011000-1234512345-' ; const ok = await p.evaluate(()=>{ for (let i=0;i<100;i++){ const s='04011000-1234512345-'+String(i).padStart(2,'0'); } return null; });
  await p.fill('#e_lw','04011000-1234512345-06'); await p.click('[data-act=erecheck]'); await p.waitForTimeout(200);
  console.log('lw status:', await p.textContent('#dlgBody .sig b'), await p.$$eval('#dlgBody .chip.c-r', e=>e.map(x=>x.closest('.item')?.textContent.trim().slice(0,100))));
  await p.screenshot({path:'s_pruef_beh.png', fullPage:true});
  await p.click('[data-act=esave]'); await p.waitForTimeout(500);
  await p.click('[data-act=exrech]'); await p.waitForTimeout(1500);
  await p.click('[data-act=ezugferd]'); await p.waitForTimeout(2500);
  await p.click('[data-close]'); await p.evaluate(()=>location.hash='rechnungen'); await p.waitForTimeout(300); await p.screenshot({path:'s_liste.png'});
  await p.evaluate(()=>location.hash='einstellungen'); await p.waitForTimeout(300);
  await p.check('input[name=theme][value=dark]'); await p.check('input[name=lang][value=en]'); await p.waitForTimeout(300); await p.screenshot({path:'s_settings.png', fullPage:true});
  console.log('ust Q4 check:', await p.evaluate(()=>1));
  console.log('errs', errs); await b.close(); })();
