// Baut Test-E-Mails (.eml) mit Anhängen
const fs = require('fs');
const b64 = p => fs.readFileSync(p).toString('base64').replace(/.{76}/g, '$&\r\n');
const mail = (subj, from, parts) => { const bd = 'BOUNDARY_' + Math.random().toString(36).slice(2);
  return [`From: ${from}`, `To: buero@example.de`, `Subject: ${subj}`, `Date: Mon, 21 Dec 2026 10:00:00 +0100`, `Message-ID: <${Math.random().toString(36).slice(2)}@test>`, 'MIME-Version: 1.0', `Content-Type: multipart/mixed; boundary="${bd}"`, '',
    `--${bd}`, 'Content-Type: text/plain; charset=utf-8', 'Content-Transfer-Encoding: quoted-printable', '', 'Anbei die Rechnung. Gr=C3=BC=C3=9Fe', ...parts.flatMap(p => [`--${bd}`, ...p]), `--${bd}--`, ''].join('\r\n'); };
const pdf = (p, name) => [`Content-Type: application/pdf; name="${name}"`, 'Content-Transfer-Encoding: base64', `Content-Disposition: attachment; filename="${name}"`, '', b64(p)];
const out = process.argv[2] || 'test/fixtures';
fs.writeFileSync(`${out}/mail_rechnung.eml`, mail('=?UTF-8?Q?Ihre_Rechnung_PN-4471_f=C3=BCr_Papier?=', '"Papierhaus Nord" <rechnung@papierhaus.example>', [pdf('test/fixtures/fremd.pdf', 'Rechnung_PN-4471.pdf')]));
fs.writeFileSync(`${out}/mail_zwei.eml`, mail('Belege Dezember', 'Shop <noreply@shop.example>', [pdf('test/fixtures/inv_ok.pdf', 'RE-2026-050.pdf'), ['Content-Type: image/jpeg', 'Content-Transfer-Encoding: base64', "Content-Disposition: attachment; filename*=UTF-8''Quittung%20M%C3%A4rz.jpg", '', b64('test/fixtures/receipt.jpg')]]));
fs.writeFileSync(`${out}/mail_ohne.eml`, mail('Hallo', 'Freund <a@b.example>', []));
console.log('ok');
