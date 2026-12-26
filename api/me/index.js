'use strict';
const web = require('../shared/web'), { membership } = require('../shared/membership');
module.exports = web.guard(async req => {
  const user = await web.session(req);
  if (!user) return web.json(200, { ready: true, signedIn: false });
  const m = await membership(user, req.query && req.query.fresh === '1');
  return web.json(200, { ready: true, signedIn: true, id: user.uid.slice(0, 16), email: user.email, admin: user.admin, ...m });
});
