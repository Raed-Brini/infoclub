// POST { email, lang } from the InfoClub site: sends the "new password" email.
// The answer never says whether an account exists. Secrets live in Vercel's environment variables.
import crypto from 'node:crypto';
import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { resetEmail } from '../lib/email.js';

const env = process.env;
const SITE = env.SITE_URL || 'https://raed-brini.github.io/infoclub/';
const ORIGINS = (env.ALLOWED_ORIGINS || new URL(SITE).origin).split(',').map(s => s.trim());
const FROM = env.RESEND_FROM || 'InfoClub <onboarding@resend.dev>';
const WEB_KEY = 'AIzaSyAm2K5xbS1kHvwEI3xH4TgAhFdPpRgZY0U'; // public, same as in the site
const HOUR = 3600e3;

const wait = ms => new Promise(r => setTimeout(r, ms));
function app() {
  if (getApps().length) return getApps()[0];
  if (env.FIREBASE_AUTH_EMULATOR_HOST) return initializeApp({ projectId: 'infoclub-6b338' });
  return initializeApp({ credential: cert(JSON.parse(env.FIREBASE_SERVICE_ACCOUNT)) });
}
/** Counts a request; false once `max` is passed within `ms`. Addresses are stored as keyed hashes only. */
async function allowed(kind, value, max, ms) {
  const id = kind + '-' + crypto.createHmac('sha256', env.RESEND_API_KEY).update(value).digest('hex').slice(0, 40);
  const db = getFirestore(app()), ref = db.collection('resetLimits').doc(id);
  return db.runTransaction(async t => {
    const d = (await t.get(ref)).data(), now = Date.now(), live = d && d.until > now;
    if (live && d.n >= max) return false;
    t.set(ref, live ? { n: d.n + 1, until: d.until } : { n: 1, until: now + ms });
    return true;
  });
}
async function send(email, lang) {
  const made = await getAuth(app()).generatePasswordResetLink(email).catch(e => {
    if (/user-not-found|email-not-found/.test(e.code) || /EMAIL_NOT_FOUND/.test(e.message)) return null;
    throw e;
  });
  if (!made) return;
  const link = new URL(SITE);
  link.search = new URLSearchParams({ mode: 'resetPassword', oobCode: new URL(made).searchParams.get('oobCode'), lang }).toString();
  const r = await fetch(env.RESEND_URL || 'https://api.resend.com/emails', {
    method: 'POST', headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: FROM, to: [email], ...resetEmail({ lang, link: link.href, email, site: SITE }) }), signal: AbortSignal.timeout(8000),
  }).catch(e => ({ ok: false, status: e.name, text: async () => '' }));
  if (r.ok) return;
  // Without a verified domain Resend only accepts its owner's address: let Firebase send its plain email.
  console.warn('Resend refused, using Firebase:', r.status, (await r.text()).slice(0, 200));
  const base = env.FIREBASE_AUTH_EMULATOR_HOST ? `http://${env.FIREBASE_AUTH_EMULATOR_HOST}/` : 'https://';
  const f = await fetch(`${base}identitytoolkit.googleapis.com/v1/accounts:sendOobCode?key=${WEB_KEY}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Firebase-Locale': lang }, body: JSON.stringify({ requestType: 'PASSWORD_RESET', email }), signal: AbortSignal.timeout(8000),
  });
  if (!f.ok) throw new Error('Firebase email failed: ' + f.status);
}

export default async function handler(req, res) {
  const origin = req.headers.origin;
  res.setHeader('Vary', 'Origin');
  res.setHeader('Cache-Control', 'no-store');
  if (!ORIGINS.includes(origin)) return res.status(403).json({ error: 'origin' });
  res.setHeader('Access-Control-Allow-Origin', origin);
  res.setHeader('Access-Control-Allow-Methods', 'POST');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  const email = String(req.body?.email ?? '').trim().toLowerCase(), lang = req.body?.lang === 'en' ? 'en' : 'fr';
  if (email.length > 254 || !/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(email)) return res.status(400).json({ error: 'email' });
  try {
    const ip = String(req.headers['x-real-ip'] || req.headers['x-forwarded-for'] || '?').split(',')[0].trim();
    // Schools share one address, so the limit per connection is higher than the limit per email.
    const ok = (await allowed('ip', ip, 30, HOUR)) && (await allowed('mail', email, 4, HOUR)) && (await allowed('all', 'day', 200, 24 * HOUR));
    if (!ok) return res.status(429).json({ error: 'many' });
    // Same delay with or without an account, so timing tells nothing either.
    await Promise.all([send(email, lang), wait(1500)]);
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error('reset', e);
    return res.status(500).json({ error: 'server' });
  }
}
