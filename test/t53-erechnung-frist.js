// E-Rechnung: vor dem Stichtag kein Prüfstatus, nur ein gesammelter Hinweis in den To-dos
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await (await b.newContext({viewport:{width:1280,height:900}})).newPage(); let err = 0;
  p.on('pageerror', e => { err++; console.log('ERR', e.message); });
  await p.goto('http://localhost:8765/app/index.html?selftest#rechnungen'); await p.waitForTimeout(700);
  const R = src => p.evaluate(s => window.__kt.run(s), src);
  await R(`S.standard = []; S.belege = []; S.dismissed = {}; S.rechnungen = [
     {id:'r1',quelle:'pdf',nummer:'2026001',kunde:'A',datum:'2026-03-01',netto19:100,pos:[]},
     {id:'r2',quelle:'pdf',nummer:'2026002',kunde:'B',datum:'2027-12-31',netto19:100,pos:[]},
     {id:'r3',quelle:'pdf',nummer:'2028001',kunde:'C',datum:'2028-01-02',netto19:100,pos:[]}];
    eChecks = (r) => ({E:[],W:[],OK:[]}); render(); 0`).catch(()=>{});
  console.log('Stichtag:', await R('eAb()'), '| nötig:', await R("S.rechnungen.map(r=>r.nummer+':'+eNeeded(r)).join(', ')"));
  console.log('To-dos:', await R("todoList().map(x=>x.kind+(x.n?'('+x.n+')':'')).join(', ')"));
  await R("S.profile.umsatzGross = true; 0"); console.log('über 800.000 €:', await R('eAb()'), await R("S.rechnungen.map(r=>r.nummer+':'+eNeeded(r)).join(', ')"));
  console.log(err ? 'FEHLER' : 'ALLES OK'); await b.close(); })();
