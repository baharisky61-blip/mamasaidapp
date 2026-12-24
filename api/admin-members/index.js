'use strict';
// Owner only: who signed up and their plan. Cards are never shown here.
const store = require('../shared/store'), web = require('../shared/web'), { membership } = require('../shared/membership');
module.exports = web.guard(async req => {
  const user = await web.session(req);
  if (!user || !user.admin) return web.json(404, { message: 'Not found.' });
  const rows = await store.all('user'), out = [];
  for (let i = 0; i < rows.length; i += 5) out.push(...await Promise.all(rows.slice(i, i + 5).map(async r => {
    const cfg = require('../shared/config'), admin = cfg.isAdmin(r.email);
    let m; try { m = await membership({ uid: r.rowKey, email: r.email, admin }); } catch { m = { status: r.status || 'unknown', until: Number(r.until) || 0, ending: !!r.ending }; }
    return { email: r.email, joined: Number(r.createdAt) || 0, lastSeen: Number(r.lastSeen) || 0, status: m.status, until: m.until, ending: m.ending };
  })));
  return web.json(200, { members: out.sort((a, b) => b.joined - a.joined) });
});
