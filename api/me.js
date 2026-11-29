const { sb } = require('./_lib/supabase');
const { verify, parseCookies, clearCookieHeader } = require('./_lib/session');
const { send, withHandler } = require('./_lib/http');

const DAY = 24 * 60 * 60 * 1000;

module.exports = withHandler(async (req, res) => {
  const cookies = parseCookies(req.headers.cookie);
  const payload = verify(cookies.hd_session, process.env.SESSION_SECRET);
  if (!payload) return send(res, 200, { authenticated: false });

  const { data: c, error } = await sb().from('customers').select('*').eq('id', payload.sub).maybeSingle();
  if (error) throw error;
  if (!c) {
    res.setHeader('Set-Cookie', clearCookieHeader('hd_session'));
    return send(res, 200, { authenticated: false });
  }

  if (c.last_active_at && Date.now() - new Date(c.last_active_at).getTime() > 90 * DAY) {
    await sb().from('customers').update({ activated: false }).eq('id', c.id);
    res.setHeader('Set-Cookie', clearCookieHeader('hd_session'));
    return send(res, 200, { authenticated: false, expired: true });
  }

  if (!c.last_active_at || Date.now() - new Date(c.last_active_at).getTime() > DAY) {
    await sb().from('customers').update({ last_active_at: new Date().toISOString() }).eq('id', c.id);
  }

  send(res, 200, { authenticated: true, name: c.full_name, email: c.email });
}, ['GET']);
