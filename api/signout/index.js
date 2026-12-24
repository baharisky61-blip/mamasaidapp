'use strict';
const store = require('../shared/store'), web = require('../shared/web');
module.exports = web.guard(async req => {
  const user = await web.session(req);
  if (user) await store.del('session', user.key);
  return web.json(200, { ready: true, signedIn: false }, { 'Set-Cookie': web.cookie('', 0) });
});
