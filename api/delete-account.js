const { sb } = require('./_lib/supabase');
const { verifyPassword } = require('./_lib/crypto');
const { verify, parseCookies, clearCookieHeader } = require('./_lib/session');
const { send, readBody, withHandler } = require('./_lib/http');

module.exports = withHandler(async (req, res) => {
  const cookies = parseCookies(req.headers.cookie);
  const payload = verify(cookies.hd_session, process.env.SESSION_SECRET);
  if (!payload) return send(res, 401, { ok: false, msg: 'Bạn cần đăng nhập để thực hiện thao tác này' });

  const v = await readBody(req);
  const password = String(v.password || '');
  if (!password) return send(res, 400, { ok: false, msg: 'Vui lòng nhập mật khẩu' });

  const { data: c, error } = await sb().from('customers').select('id, password_hash').eq('id', payload.sub).maybeSingle();
  if (error) throw error;
  if (!c || !verifyPassword(password, c.password_hash)) {
    return send(res, 401, { ok: false, msg: 'Mật khẩu không đúng' });
  }

  const { error: delErr } = await sb().from('customers').delete().eq('id', c.id);
  if (delErr) throw delErr;

  res.setHeader('Set-Cookie', clearCookieHeader('hd_session'));
  send(res, 200, { ok: true });
}, ['POST']);
