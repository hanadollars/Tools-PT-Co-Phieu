const { verify, parseCookies } = require('./session');

function requireAdmin(req) {
  const cookies = parseCookies(req.headers.cookie);
  const payload = verify(cookies.hd_admin, process.env.SESSION_SECRET);
  return !!(payload && payload.admin);
}

module.exports = { requireAdmin };
