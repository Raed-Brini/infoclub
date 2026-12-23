// The "new password" email. Tables and inline styles only: that is what mail apps understand.
const T = {
  fr: {
    subject: 'Choisis ton nouveau mot de passe InfoClub', preview: 'Le lien est valable une heure.', title: 'Nouveau mot de passe',
    hello: 'Bonjour,', body: 'Tu as demandé à changer le mot de passe de ton compte InfoClub. Clique sur le bouton pour en choisir un nouveau.',
    button: 'Choisir mon mot de passe', valid: 'Ce lien est valable une heure et ne marche qu’une seule fois.', copy: 'Le bouton ne marche pas ? Copie cette adresse dans ton navigateur :',
    ignore: 'Tu n’as rien demandé ? Ignore cet e-mail : ton mot de passe ne change pas.', foot: 'InfoClub, l’informatique au lycée pour 2TI, 3SI et 4SI.', to: 'Envoyé à',
  },
  en: {
    subject: 'Choose your new InfoClub password', preview: 'The link works for one hour.', title: 'New password',
    hello: 'Hello,', body: 'You asked to change the password of your InfoClub account. Click the button to choose a new one.',
    button: 'Choose my password', valid: 'This link works for one hour, and only once.', copy: 'Button not working? Copy this address into your browser:',
    ignore: 'Did not ask for this? Ignore this email: your password stays the same.', foot: 'InfoClub, computer science for 2TI, 3SI and 4SI students.', to: 'Sent to',
  },
};
const esc = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export function resetEmail({ lang, link, email, site }) {
  const t = T[lang], url = esc(link), font = "font-family:Verdana,'Segoe UI',Arial,sans-serif;", p = `${font}margin:0 0 16px;font-size:16px;line-height:1.6;color:#17204d;`;
  const html = `<!doctype html>
<html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${t.subject}</title></head>
<body style="margin:0;padding:0;background:#eef2fb;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${t.preview}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#eef2fb;"><tr><td align="center" style="padding:28px 14px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;">
<tr><td style="padding:0 0 18px;"><a href="${esc(site)}" style="text-decoration:none;"><table role="presentation" cellpadding="0" cellspacing="0"><tr>
<td width="36" height="36" align="center" valign="middle" bgcolor="#2340c4" style="background:#2340c4;border-radius:7px;${font}font-size:22px;line-height:36px;font-weight:bold;color:#fbfcff;">&larr;</td>
<td style="padding-left:11px;${font}font-size:20px;font-weight:bold;color:#17204d;">InfoClub</td></tr></table></a></td></tr>
<tr><td bgcolor="#fbfcff" style="background:#fbfcff;border:1px solid #c3cce8;border-left:4px solid #cf2743;padding:32px 28px;">
<h1 style="${font}margin:0 0 22px;font-size:25px;line-height:1.25;color:#17204d;"><span style="background:#ffe45c;padding:2px 6px;">${t.title}</span></h1>
<p style="${p}">${t.hello}</p>
<p style="${p}">${t.body}</p>
<table role="presentation" cellpadding="0" cellspacing="0" style="margin:26px 0;"><tr><td bgcolor="#2340c4" style="background:#2340c4;border-radius:6px;"><a href="${url}" style="display:inline-block;padding:14px 24px;${font}font-size:16px;font-weight:bold;color:#fbfcff;text-decoration:none;">${t.button}</a></td></tr></table>
<p style="${p}">${t.valid}</p>
<p style="${p}font-size:14px;color:#4c5682;margin-bottom:6px;">${t.copy}</p>
<p style="${font}margin:0 0 22px;font-size:13px;line-height:1.5;word-break:break-all;"><a href="${url}" style="color:#2340c4;">${url}</a></p>
<p style="${p}margin:0;padding-top:18px;border-top:1px solid #c3cce8;font-size:14px;color:#4c5682;">${t.ignore}</p>
</td></tr>
<tr><td style="padding:18px 4px 0;${font}font-size:13px;line-height:1.6;color:#4c5682;">${t.foot}<br>${t.to} ${esc(email)}</td></tr>
</table></td></tr></table></body></html>`;
  const text = [t.title, '', t.hello, t.body, '', link, '', t.valid, t.ignore, '', t.foot].join('\n');
  return { subject: t.subject, html, text };
}
