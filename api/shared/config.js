'use strict';
// Every secret lives only in Azure's application settings. Nothing here is ever sent to the browser.
//   APP_STORAGE        Azure Storage connection string (accounts and cards)
//   APP_SECRET         long random text used to scramble codes and account ids (never change it once people have accounts)
//   ACS_CONNECTION     Azure Communication Services connection string (sends the sign-in codes)
//   MAIL_FROM          the address the codes come from
//   STRIPE_READ_KEY    READ-ONLY Stripe key (customers, subscriptions, coupons)
//   ADMIN_EMAILS       who is the owner, separated by commas
const list = v => String(v || '').split(',').map(x => x.trim().toLowerCase()).filter(Boolean);
module.exports = {
  // Until all of these are set, sign-in stays switched off and the website works the way it always has.
  ready: () => !!(process.env.APP_SECRET && process.env.APP_STORAGE && process.env.ACS_CONNECTION && process.env.MAIL_FROM && process.env.STRIPE_READ_KEY && process.env.ADMIN_EMAILS),
  secret: () => process.env.APP_SECRET,
  isAdmin: email => list(process.env.ADMIN_EMAILS).includes(email),
  CODE_MINUTES: 10, CODE_TRIES: 5, CODES_PER_HOUR: 5, CODES_PER_HOUR_IP: 20, CODES_PER_HOUR_SITE: 300,
  SESSION_DAYS: 90, MAX_CARDS: 60,
  MAX_IMAGE: 10 * 1024 * 1024, MAX_SOUND: 15 * 1024 * 1024, MAX_META: 20 * 1024
};
