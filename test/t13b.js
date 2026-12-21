const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage();
  await p.setContent('<html></html>'); await p.addScriptTag({path:'pp.js'});
  const fs=require('fs'); const data = fs.readFileSync(process.argv[2]).toString('base64');
  const r = await p.evaluate(async d => { const bl = await (await fetch('data:image/jpeg;base64,'+d)).blob(); const o = await processPhoto(new File([bl],'x.jpg',{type:'image/jpeg'})); return {w:o.w,h:o.h,cropped:o.cropped,url:o.dataUrl}; }, data);
  fs.writeFileSync(process.argv[3], Buffer.from(r.url.split(',')[1],'base64')); console.log(r.w,r.h,r.cropped); await b.close(); })();
