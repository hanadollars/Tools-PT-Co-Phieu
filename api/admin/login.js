const crypto = require('crypto');
const { sign, cookieHeader } = require('../_lib/session');
const { send, readBody, withHandler } = require('../_lib/http');

const ADMIN_MAX_AGE = 7 * 24 * 60 * 60; // giây

function safeEqual(a, b) {
  const ba = Buffer.from(String(a)), bb = Buffer.from(String(b));
  return ba.length === bb.length && crypto.timingSafeEqual(ba, bb);
}

module.exports = withHandler(async (req, res) => {
  const v = await readBody(req);
  const password = String(v.password || '');
  if (!process.env.ADMIN_PASSWORD || !password || !safeEqual(password, process.env.ADMIN_PASSWORD)) {
    return send(res, 401, { ok: false, msg: 'Mật khẩu không đúng' });
  }
  const token = sign({ admin: true }, process.env.SESSION_SECRET, ADMIN_MAX_AGE);
  res.setHeader('Set-Cookie', cookieHeader('hd_admin', token, { maxAge: ADMIN_MAX_AGE }));
  send(res, 200, { ok: true });
}, ['POST']);
