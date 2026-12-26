'use strict';
const crypto = require('crypto');
const cfg = require('./config'), store = require('./store');
const ALLOWED = ['mamasaidapp.com', 'www.mamasaidapp.com'];
// Test websites Azure builds for this app.
const TEST_SITE = /^lemon-grass-0b0d26010(-[a-z0-9]+)?\.[a-z0-9.]*azurestaticapps\.net$/;

function hostAllowed(req) {
  let host; try { host = new URL(req.headers.origin || req.headers.referer || '').hostname; } catch { return false; }
  return ALLOWED.includes(host) || TEST_SITE.test(host) || (process.env.APP_STORAGE === 'memory' && host === 'localhost');
}
const json = (status, body, headers = {}) => ({ status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...headers }, body });
const hmac = (kind, text) => crypto.createHmac('sha256', cfg.secret()).update(`${kind}:${text}`).digest('hex');
const same = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); };
const userId = email => hmac('user', email).slice(0, 40);
function cleanEmail(v) {
  const e = typeof v === 'string' ? v.trim().toLowerCase() : '';
  return e.length <= 254 && /^[^\s@<>"',;:()\\]+@[^\s@<>"',;:()\\]+\.[a-z]{2,}$/.test(e) ? e : null;
}
const COOKIE = 'mama_session';
function cookieValue(req) {
  const m = String(req.headers.cookie || '').match(/(?:^|;\s*)mama_session=([A-Za-z0-9_-]{40,64})(?:;|$)/);
  return m ? m[1] : null;
}
const cookie = (value, seconds) => `${COOKIE}=${value}; Path=/; Max-Age=${seconds}; HttpOnly; Secure; SameSite=Lax`;
async function startSession(email) {
  const token = crypto.randomBytes(32).toString('base64url');
  const seconds = cfg.SESSION_DAYS * 86400;
  await store.put('session', hmac('session', token), { uid: userId(email), email, exp: Date.now() + seconds * 1000 });
  return cookie(token, seconds);
}
async function session(req) {
  const token = cookieValue(req); if (!token) return null;
  const row = await store.get('session', hmac('session', token));
  if (!row) return null;
  if (Number(row.exp) < Date.now()) { await store.del('session', row.rowKey); return null; }
  return { uid: row.uid, email: row.email, admin: cfg.isAdmin(row.email), key: row.rowKey };
}
// Wraps every sign-in function: friendly errors, no secrets in messages.
const guard = work => async function (context, req) {
  try {
    if (!cfg.ready()) { context.res = json(200, { ready: false }); return; }
    if (req.method !== 'GET' && !hostAllowed(req)) { context.res = json(403, { message: 'Not allowed.' }); return; }
    context.res = await work(req, context);
  } catch (e) {
    context.log.error(`Account function failed: ${e.name} ${e.statusCode || e.code || ''}`);
    context.res = json(500, { message: 'Something went wrong on our side. Please try again in a minute.' });
  }
};
module.exports = { hostAllowed, json, hmac, same, userId, cleanEmail, cookie, startSession, session, guard };
