'use strict';
// Each person's saved cards. The account always comes from the sign-in cookie, never from the web address, so nobody can ask for somebody else's.
const cfg = require('../shared/config'), store = require('../shared/store'), web = require('../shared/web'), { membership } = require('../shared/membership');
const TYPES = { image: /^image\/(jpeg|png|webp|gif)$/, sound: /^audio\/[a-z0-9.+-]+$|^video\/(mp4|webm|quicktime)$/ };
const bytes = req => Buffer.isBuffer(req.body) ? req.body : req.body instanceof Uint8Array ? Buffer.from(req.body) : null;
module.exports = web.guard(async req => {
  const user = await web.session(req);
  if (!user) return web.json(401, { message: 'Please sign in first.' });
  const { id, part } = req.params || {}, P = `card-${user.uid}`;
  if (id && !/^[0-9]{10,16}(-[a-z0-9]{1,8})?$/.test(id)) return web.json(400, { message: 'Unknown card.' });
  const folder = `${user.uid}/${id}/`;

  if (req.method === 'GET') {
    if (!id) {
      const rows = (await store.all(P)).filter(r => r.done).map(r => ({ id: r.rowKey, savedAt: Number(r.savedAt), draft: JSON.parse(r.draft), image: !!r.image, sound: !!r.sound }));
      return web.json(200, { cards: rows.sort((a, b) => b.savedAt - a.savedAt) });
    }
    if (!TYPES[part]) return web.json(404, { message: 'Not found.' });
    const blob = await store.getBlob(folder + part);
    if (!blob) return web.json(404, { message: 'Not found.' });
    return { status: 200, isRaw: true, headers: { 'Content-Type': blob.type, 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff', 'Content-Disposition': 'attachment' }, body: blob.buffer };
  }
  if (!id) return web.json(400, { message: 'Unknown card.' });
  if (req.method === 'DELETE') { await store.del(P, id); await store.delBlobs(folder); return web.json(200, { deleted: true }); }

  // Saving is for members. People whose membership ended can still open and delete their cards.
  if (!(await membership(user)).member) return web.json(402, { message: 'Start your free week to save cards.' });
  const body = bytes(req);
  if (!body) return web.json(400, { message: 'That card could not be read.' });
  if (part) {
    if (!TYPES[part]) return web.json(404, { message: 'Not found.' });
    const type = String(req.headers['x-file-type'] || '').split(';')[0].toLowerCase();
    if (!TYPES[part].test(type)) return web.json(415, { message: 'That kind of file can\'t be saved.' });
    if (!body.length || body.length > (part === 'image' ? cfg.MAX_IMAGE : cfg.MAX_SOUND)) return web.json(413, { message: 'That file is too big to save.' });
    if (!await store.get(P, id)) {
      if ((await store.all(P)).length >= cfg.MAX_CARDS) return web.json(409, { message: `My Cards is full (${cfg.MAX_CARDS} cards). Delete one first.` });
      await store.put(P, id, { savedAt: Date.now(), draft: '{}', done: false });
    }
    await store.putBlob(folder + part, body, type);
    return web.json(200, { saved: true });
  }
  if (body.length > cfg.MAX_META) return web.json(413, { message: 'That card is too big to save.' });
  let card; try { card = JSON.parse(body.toString('utf8')); } catch { card = null; }
  if (!card || typeof card.draft !== 'object' || !card.draft) return web.json(400, { message: 'That card could not be read.' });
  if (!await store.get(P, id) && (await store.all(P)).length >= cfg.MAX_CARDS) return web.json(409, { message: `My Cards is full (${cfg.MAX_CARDS} cards). Delete one first.` });
  await store.put(P, id, { savedAt: Number(card.savedAt) || Date.now(), draft: JSON.stringify(card.draft), image: !!card.image, sound: !!card.sound, done: true });
  return web.json(200, { saved: true });
});
