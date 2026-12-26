'use strict';
// Asks Stripe whether an email has a free week or a paid membership. The answer is kept for 5 minutes.
const cfg = require('./config'), store = require('./store');
const PRODUCTS = (process.env.MAMA_PRODUCTS || 'prod_UEYbbcAY3rOxnJ').split(',').map(x => x.trim());
const GOOD = ['trialing', 'active', 'past_due']; // past_due: Stripe is still retrying the card, so she isn't locked out yet
async function stripe(path) {
  const r = await fetch(`https://api.stripe.com/v1/${path}`, { headers: { Authorization: `Bearer ${process.env.STRIPE_READ_KEY}` }, signal: AbortSignal.timeout(15000) });
  if (!r.ok) throw Object.assign(Error('stripe'), { statusCode: r.status });
  return r.json();
}
async function lookUp(email) {
  const q = encodeURIComponent(`email:"${email.replace(/["\\]/g, '')}"`);
  const [exact, found] = await Promise.all([stripe(`customers?limit=20&email=${encodeURIComponent(email)}`), stripe(`customers/search?limit=20&query=${q}`).catch(() => ({ data: [] }))]);
  // The search is loose, so keep only customers whose email really is this one.
  const ids = [...new Set([...exact.data, ...found.data].filter(c => String(c.email || '').toLowerCase() === email).map(c => c.id))];
  let best = { status: 'none', until: 0, ending: false };
  for (const id of ids) {
    const subs = await stripe(`subscriptions?status=all&limit=20&customer=${id}`);
    for (const s of subs.data) {
      // This Stripe account sells other things too. Only a Mama Said subscription opens Mama Said.
      if (!(s.items && s.items.data || []).some(i => i.price && PRODUCTS.includes(i.price.product))) continue;
      if (best.status === 'none') best.status = 'ended';
      const rank = GOOD.indexOf(s.status) < 0 ? 9 : { active: 0, trialing: 1, past_due: 2 }[s.status];
      const now = GOOD.indexOf(best.status) < 0 ? 9 : { active: 0, trialing: 1, past_due: 2 }[best.status];
      if (rank < now) best = { status: s.status, until: (s.trial_end && s.status === 'trialing' ? s.trial_end : s.current_period_end || (s.items && s.items.data[0] && s.items.data[0].current_period_end) || 0) * 1000, ending: !!s.cancel_at_period_end };
    }
  }
  return best;
}
async function membership(user, fresh = false) {
  if (user.admin) return { member: true, status: 'owner', until: 0, ending: false };
  const row = await store.get('user', user.uid);
  const saved = row && row.status ? { status: row.status, until: Number(row.until) || 0, ending: !!row.ending } : null;
  const age = row ? Date.now() - Number(row.checkedAt || 0) : Infinity;
  if (saved && age < (fresh ? 10000 : 300000)) return { member: GOOD.includes(saved.status), ...saved };
  let now;
  try { now = await lookUp(user.email); }
  catch (e) { if (saved && age < 86400000) return { member: GOOD.includes(saved.status), ...saved }; throw e; } // Stripe hiccup: trust the last answer for a day
  await store.put('user', user.uid, { ...(row || { createdAt: Date.now() }), email: user.email, ...now, checkedAt: Date.now() });
  return { member: GOOD.includes(now.status), ...now };
}
module.exports = { membership };
