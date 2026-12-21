const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage();
  const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(() => { window.__saved=[]; window.claude = { use: async n => n==='downloads' ? { save: async ({filename,data}) => window.__saved.push({filename, text: await data.text()}) } : null }; });
  await p.goto('file://' + process.cwd() + '/../app/index.html'); await p.waitForTimeout(600);
  await p.click('[data-act=ttest]'); await p.evaluate(()=>location.hash='export'); await p.waitForTimeout(300);
  await p.fill('#mpw1','geheim1234'); await p.fill('#mpw2','geheim1234'); await p.click('[data-act=move]'); await p.waitForTimeout(1500);
  const f = (await p.evaluate(()=>window.__saved))[0]; require('fs').writeFileSync('umzug.json', f.text); console.log(f.filename, f.text.slice(0,60));
  // new device
  const c2 = await b.newContext(); const p2 = await c2.newPage(); p2.on('pageerror',e=>errs.push(e.message));
  await p2.goto('file://' + process.cwd() + '/../app/index.html#export'); await p2.waitForTimeout(600);
  await p2.setInputFiles('#fRestore','umzug.json'); await p2.waitForTimeout(300);
  await p2.fill('#rpw','falsch'); await p2.click('[data-act=restore2]'); await p2.waitForTimeout(1200); console.log('wrong pw toast:', await p2.textContent('.toast').catch(()=>null));
  await p2.fill('#rpw','geheim1234'); await p2.click('[data-act=restore2]'); await p2.waitForTimeout(1500);
  await p2.evaluate(()=>location.hash='belege'); await p2.waitForTimeout(300); console.log('restored has Trattoria:', (await p2.textContent('#view')).includes('Trattoria'));
  console.log(errs); await b.close(); })();
