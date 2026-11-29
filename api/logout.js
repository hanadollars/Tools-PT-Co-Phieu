const { clearCookieHeader } = require('./_lib/session');
const { send, withHandler } = require('./_lib/http');

module.exports = withHandler(async (req, res) => {
  res.setHeader('Set-Cookie', clearCookieHeader('hd_session'));
  send(res, 200, { ok: true });
}, ['POST']);
