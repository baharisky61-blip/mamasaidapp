'use strict';
const cfg = require('../shared/config'), store = require('../shared/store'), web = require('../shared/web');
module.exports = web.guard(async req => {
  const email = web.cleanEmail(req.body && req.body.email), code = String((req.body && req.body.code) || '').replace(/\D/g, '');
  const wrong = web.json(400, { message: 'That code is not right, or it ran out. Check it, or ask for a new one.' });
  if (!email || code.length !== 6) return wrong;
  const uid = web.userId(email), row = await store.get('code', uid);
  if (!row || Number(row.exp) < Date.now() || Number(row.tries) >= cfg.CODE_TRIES) return wrong;
  // Count the try before checking it, so many guesses at once can't slip past the limit.
  if (!await store.swap(row, { hash: row.hash, exp: Number(row.exp), tries: Number(row.tries) + 1 })) return wrong;
  if (!web.same(row.hash, web.hmac('code', `${uid}:${code}`))) return wrong;
  await store.del('code', uid);
  const user = await store.get('user', uid);
  await store.put('user', uid, { ...(user || { createdAt: Date.now() }), email, lastSeen: Date.now() });
  return web.json(200, { ready: true, signedIn: true }, { 'Set-Cookie': await web.startSession(email) });
});
