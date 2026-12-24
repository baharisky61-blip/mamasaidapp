// Who is signed in. Used by every page. If sign-in is not switched on yet, nothing on the page changes.
(function () {
  const headers = { 'Content-Type': 'application/json' };
  async function ask(path, options) {
    const r = await fetch(path, { credentials: 'same-origin', cache: 'no-store', ...options });
    let body = {}; try { body = await r.json(); } catch {}
    if (!r.ok) throw Object.assign(Error(body.message || 'Something went wrong. Please try again.'), { status: r.status });
    return body;
  }
  const post = (path, body) => ask(path, { method: 'POST', headers, body: JSON.stringify(body || {}) });
  const me = fresh => ask('/api/me' + (fresh ? '?fresh=1' : ''));
  const ready = me().catch(() => ({ ready: false }));
  function show(user) {
    document.querySelectorAll('[data-account]').forEach(a => { a.hidden = !user.ready; a.textContent = user.signedIn ? 'Account / Sign Out' : 'Sign In'; });
    // Members already joined, so the home page stops asking them to.
    if (user.signedIn && user.member) document.querySelectorAll('[data-join]').forEach(a => { a.removeAttribute('data-founder'); a.href = 'designer.html?cards=1'; a.textContent = user.status === 'trialing' ? "You're on your free week. Open My Cards" : "You're a member. Open My Cards"; });
    document.querySelectorAll('[data-just-joined]').forEach(a => { a.hidden = !user.ready || !!user.signedIn; });
  }
  ready.then(user => document.readyState === 'loading' ? addEventListener('DOMContentLoaded', () => show(user)) : show(user));

  // Founder buttons add the founder price by themselves. When the 50 spots are gone, they go back to the regular price.
  addEventListener('DOMContentLoaded', () => {
    const links = document.querySelectorAll('a[data-founder]');
    if (links.length) ask('/api/founders').then(d => { if (d.left <= 0) document.querySelectorAll('a[data-founder]').forEach(a => { a.href = a.href.split('?')[0]; }); }).catch(() => {});
  });

  /* Cards kept in the account */
  const raw = (path, method, body, type) => ask(path, { method, headers: { 'Content-Type': 'application/octet-stream', ...(type ? { 'X-File-Type': type } : {}) }, body });
  async function saveCard(card) {
    const { image, sound, ...words } = card.draft, id = encodeURIComponent(card.id);
    if (image) await raw(`/api/cards/${id}/image`, 'PUT', image, image.type || 'image/jpeg');
    if (sound) await raw(`/api/cards/${id}/sound`, 'PUT', sound, sound.type || 'audio/mpeg');
    await raw(`/api/cards/${id}`, 'PUT', new Blob([JSON.stringify({ savedAt: card.savedAt, draft: words, image: !!image, sound: !!sound })]));
  }
  async function part(id, name) {
    const r = await fetch(`/api/cards/${encodeURIComponent(id)}/${name}`, { credentials: 'same-origin', cache: 'no-store' });
    if (!r.ok) throw Error('This card could not be opened. Please try again.');
    return r.blob();
  }
  window.MamaAccount = {
    ready, me, show,
    sendCode: email => post('/api/auth/code', { email }),
    verify: (email, code) => post('/api/auth/verify', { email, code }),
    signOut: () => post('/api/auth/signout'),
    members: () => ask('/api/owner/members'),
    cards: async () => (await ask('/api/cards')).cards,
    saveCard, part,
    deleteCard: id => ask(`/api/cards/${encodeURIComponent(id)}`, { method: 'DELETE' })
  };
})();
