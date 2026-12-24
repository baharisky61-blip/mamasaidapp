'use strict';
const crypto = require('crypto');
const cfg = require('../shared/config'), store = require('../shared/store'), web = require('../shared/web'), mail = require('../shared/mail');
async function underLimit(kind, who, max) {
  const key = web.hmac(kind, who), now = Date.now();
  for (let i = 0; i < 4; i++) {
    const row = await store.get('limit', key);
    if (!row || Number(row.until) < now) { await store.put('limit', key, { count: 1, until: now + 3600000 }); return true; }
    if (Number(row.count) >= max) return false;
    if (await store.swap(row, { count: Number(row.count) + 1, until: Number(row.until) })) return true;
  }
  return false;
}
module.exports = web.guard(async (req, context) => {
  const email = web.cleanEmail(req.body && req.body.email);
  if (!email) return web.json(400, { message: 'Please check your email address and try again.' });
  const ip = String(req.headers['x-forwarded-for'] || 'unknown').split(',')[0].trim().replace(/:\d+$/, '');
  // The last check caps the whole site, so nobody can run up the email bill.
  if (!await underLimit('ip', ip, cfg.CODES_PER_HOUR_IP) || !await underLimit('email', email, cfg.CODES_PER_HOUR) || !await underLimit('site', 'all', cfg.CODES_PER_HOUR_SITE))
    return web.json(429, { message: 'That was a lot of codes. Please wait an hour, then try again.' });
  const code = String(crypto.randomInt(0, 1000000)).padStart(6, '0'), uid = web.userId(email);
  // Send first, so if the email can't go out, the last code they got still works.
  try { await mail.sendCode(email, code); }
  catch (e) { context.log.error(`Code email failed: ${e.statusCode || e.name}`); return web.json(503, { message: e.statusCode === 429 ? "We've sent a lot of codes just now. Please wait a few minutes, then try again." : "We couldn't send your code. Please try again in a minute." }); }
  await store.put('code', uid, { hash: web.hmac('code', `${uid}:${code}`), exp: Date.now() + cfg.CODE_MINUTES * 60000, tries: 0 });
  // The answer is the same for everybody, so nobody can use this to find out who is a member.
  return web.json(200, { ready: true, sent: true });
});
