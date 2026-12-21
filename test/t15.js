const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await (await b.newContext({viewport:{width:400,height:850}})).newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(() => { window.claude = { use: async n => n==='sample' ? Object.assign(async()=>({text:''}),{ limits: async()=>({images:true}), json: async (pr,o) => o&&o.images ? {betrag:42.5} : {ok:true} }) : null }; });
  await p.goto('http://localhost:8765/index.html#einstellungen'); await p.waitForTimeout(600);
  await p.click('[data-act=aitest]'); await p.waitForTimeout(1500); console.log((await p.textContent('#dlgBody')).replace(/\s+/g,' '));
  await p.click('[data-close]'); const [fc] = await Promise.all([p.waitForEvent('filechooser',{timeout:3000}).catch(()=>null), p.click('#tabbar .fab')]); console.log('filechooser:', !!fc);
  console.log(errs); await b.close(); })();
