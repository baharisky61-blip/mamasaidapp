'use strict';
const sent = [];
async function sendCode(to, code) {
  if (process.env.ACS_CONNECTION === 'memory') { sent.push({ to, code }); return; }
  const { EmailClient } = require('@azure/communication-email');
  const client = new EmailClient(process.env.ACS_CONNECTION, { retryOptions: { maxRetries: 1, maxRetryDelayInMs: 3000 } });
  const spaced = `${code.slice(0, 3)} ${code.slice(3)}`;
  await client.beginSend({
    senderAddress: process.env.MAIL_FROM,
    replyTo: [{ address: 'hello@mamasaidapp.com' }],
    recipients: { to: [{ address: to }] },
    content: {
      subject: `${code} is your Mama Said code`,
      plainText: `Come on in, baby.\n\nYour Mama Said sign-in code is ${spaced}\n\nIt works for 10 minutes. Never share it. We will never call or text you to ask for it.\n\nIf you didn't ask to sign in, you can ignore this email.`,
      html: `<div style="font-family:Georgia,serif;max-width:460px;margin:auto;padding:28px;background:#FFFCF5;color:#15394A;border:1px solid #E3CAA0;border-radius:16px"><h1 style="font-size:26px;margin:0 0 8px">Come on in, baby.</h1><p style="font-size:18px">Your Mama Said sign-in code is</p><p style="font-size:40px;letter-spacing:6px;font-weight:bold;color:#0B4057;margin:12px 0">${spaced}</p><p style="font-size:16px">It works for 10 minutes. Never share it. We will never call or text you to ask for it.</p><p style="font-size:14px;color:#4F626A">If you didn't ask to sign in, you can ignore this email.</p></div>`
    }
  });
}
module.exports = { sendCode, _sent: sent };
