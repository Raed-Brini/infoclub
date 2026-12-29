// The "new password" email. Tables and inline styles only: that is what mail apps understand.
// Bob is a background, not an <img>: Gmail puts a download button on pictures, and a link would change the cursor.
// 37.05% is the height of bob.png divided by its width. Outlook on Windows ignores backgrounds, so it gets the <img>.
const T = {
  fr: {
    subject: 'Choisis ton nouveau mot de passe AlgoBob', preview: 'Le lien est valable une heure.', title: 'Nouveau mot de passe',
    hello: 'Bonjour,', body: 'Tu as demandé à changer le mot de passe de ton compte AlgoBob. Clique sur le bouton pour en choisir un nouveau.',
    button: 'Choisir mon mot de passe', valid: 'Ce lien est valable une heure et ne marche qu’une seule fois.', copy: 'Le bouton ne marche pas ? Copie cette adresse dans ton navigateur :',
    ignore: 'Tu n’as rien demandé ? Ignore cet e-mail : ton mot de passe ne change pas.', foot: 'AlgoBob, l’informatique au lycée pour 2TI, 3SI et 4SI.', to: 'Envoyé à', by: 'par', ask: 'Une question ? Écris à', bob: 'Bob perd l’équilibre sur une boule orange.',
  },
  en: {
    subject: 'Choose your new AlgoBob password', preview: 'The link works for one hour.', title: 'New password',
    hello: 'Hello,', body: 'You asked to change the password of your AlgoBob account. Click the button to choose a new one.',
    button: 'Choose my password', valid: 'This link works for one hour, and only once.', copy: 'Button not working? Copy this address into your browser:',
    ignore: 'Did not ask for this? Ignore this email: your password stays the same.', foot: 'AlgoBob, computer science for 2TI, 3SI and 4SI students.', to: 'Sent to', by: 'by', ask: 'A question? Write to', bob: 'Bob loses his balance on an orange ball.',
  },
};
const esc = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export function resetEmail({ lang, link, email, site, support }) {
  const t = T[lang], url = esc(link), bob = esc(new URL('email/bob.png', site).href), font = "font-family:Arial,Helvetica,sans-serif;", bold = "font-family:'Arial Black',Arial,sans-serif;font-weight:900;", p = `${font}margin:0 0 16px;font-size:16px;line-height:1.6;color:#14110f;`;
  const html = `<!doctype html>
<html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${t.subject}</title></head>
<body style="margin:0;padding:0;background:#e9edec;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${t.preview}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#e9edec;"><tr><td align="center" style="padding:28px 14px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;">
<tr><td style="padding:0 0 18px;"><a href="${esc(site)}" style="text-decoration:none;"><table role="presentation" cellpadding="0" cellspacing="0"><tr>
<td style="${bold}font-size:24px;letter-spacing:-1px;color:#14110f;">AlgoBob <span style="${font}font-size:14px;font-weight:bold;letter-spacing:0;color:#4a504e;">${t.by} InfoClub</span></td></tr></table></a></td></tr>
<tr><td style="font-size:0;line-height:0;background-image:url('${bob}');background-repeat:no-repeat;background-position:center;background-size:100% 100%;"><!--[if mso]><img src="${bob}" width="560" height="208" alt="${t.bob}"><![endif]--><!--[if !mso]><!--><div role="img" aria-label="${t.bob}" style="padding-top:37.05%;font-size:0;line-height:0;">&nbsp;</div><!--<![endif]--></td></tr>
<tr><td bgcolor="#ffffff" style="background:#ffffff;padding:32px 28px;">
<h1 style="${bold}margin:0 0 22px;font-size:32px;line-height:1.05;letter-spacing:-1.5px;color:#14110f;">${t.title}</h1>
<p style="${p}">${t.hello}</p>
<p style="${p}">${t.body}</p>
<table role="presentation" cellpadding="0" cellspacing="0" style="margin:26px 0;"><tr><td bgcolor="#14110f" style="background:#14110f;"><a href="${url}" style="display:inline-block;padding:14px 24px;${font}font-size:16px;font-weight:bold;color:#ffffff;text-decoration:none;">${t.button}</a></td></tr></table>
<p style="${p}">${t.valid}</p>
<p style="${p}font-size:14px;color:#4a504e;margin-bottom:6px;">${t.copy}</p>
<p style="${font}margin:0 0 22px;font-size:13px;line-height:1.5;word-break:break-all;"><a href="${url}" style="color:#14110f;">${url}</a></p>
<p style="${p}margin:0;padding-top:18px;border-top:1px solid #bccac5;font-size:14px;color:#4a504e;">${t.ignore}</p>
</td></tr>
<tr><td style="padding:18px 4px 0;${font}font-size:13px;line-height:1.6;color:#4a504e;">${t.foot}<br>${t.ask} <a href="mailto:${esc(support)}" style="color:#14110f;">${esc(support)}</a><br>${t.to} ${esc(email)}</td></tr>
</table></td></tr></table></body></html>`;
  const text = [t.title, '', t.hello, t.body, '', link, '', t.valid, t.ignore, '', t.foot, `${t.ask} ${support}`].join('\n');
  return { subject: t.subject, html, text };
}
